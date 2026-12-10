
$image = "dhilip11/cinebook:latest"
$container = "cinebook-container"
$interval = 60

Write-Host "CineBook Auto Deployment Started" -ForegroundColor Cyan

while ($true) {

    Write-Host ""
    Write-Host "Checking for updates: $(Get-Date)"

    docker pull $image

    if ($LASTEXITCODE -ne 0) {
        Write-Host "Image pull failed. Retrying later." -ForegroundColor Red
        Start-Sleep -Seconds $interval
        continue
    }

    $latestImage = docker image inspect $image --format '{{.Id}}'

    if ($LASTEXITCODE -ne 0) {
        Start-Sleep -Seconds $interval
        continue
    }

    $currentImage = docker container inspect $container --format '{{.Image}}' 2>$null
    $running = docker container inspect $container --format '{{.State.Running}}' 2>$null

    if ($latestImage -ne $currentImage -or $running -ne "true") {

        Write-Host "Deployment required!" -ForegroundColor Yellow

        $existing = docker ps -aq --filter "name=^/$container$"

        if ($existing) {
            docker rm -f $container

            if ($LASTEXITCODE -ne 0) {
                Start-Sleep -Seconds $interval
                continue
            }
        }

        docker run -d `
            --restart unless-stopped `
            -p 127.0.0.1:3000:3000 `
            --name $container `
            $image

        if ($LASTEXITCODE -eq 0) {

            $healthy = $false

            for ($i = 0; $i -lt 10; $i++) {
                try {
                    $response = Invoke-RestMethod `
                        http://localhost:3000/health `
                        -TimeoutSec 3

                    if ($response.status -eq "healthy") {
                        $healthy = $true
                        break
                    }
                }
                catch {}

                Start-Sleep -Seconds 2
            }

            if ($healthy) {
                Write-Host "Deployment Successful!" -ForegroundColor Green
            }
            else {
                Write-Host "Health Check Failed!" -ForegroundColor Red
                docker logs $container
            }

        }
        else {
            Write-Host "Deployment Failed!" -ForegroundColor Red
        }

    }
    else {
        Write-Host "Already running the latest image." -ForegroundColor Green
    }

    Start-Sleep -Seconds $interval
}
