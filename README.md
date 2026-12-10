# DevOps Internship – Task 1

**Intern Name:** Dhilip C  
**Organization:** Elevate Labs  
**Domain:** DevOps  
**Task:** 01  
**Date:** 10 December 2026

## Objective

To implement a CI/CD pipeline using GitHub Actions to automatically test, build and deploy a Node.js web application using Docker and Docker Hub.

## Tools Used

- Git and GitHub
- GitHub Actions
- Node.js and Express.js
- Docker and Docker Hub
- PowerShell
- Visual Studio Code

## Sample Application

CineBook – A simple movie ticket booking application developed using HTML, CSS, JavaScript and Node.js to demonstrate CI/CD automation.

## Steps Performed

1. Created a GitHub repository for Task 1.
2. Developed a sample Node.js movie ticket booking application.
3. Created 10 automated test cases.
4. Created a Dockerfile to containerize the application.
5. Built and tested the Docker image locally.
6. Created a Docker Hub repository.
7. Configured GitHub Secrets for secure authentication.
8. Created the CI/CD workflow in `.github/workflows/main.yml`.
9. Automated testing, Docker image building and image publishing.
10. Configured a PowerShell script for automatic local container deployment.
11. Verified application health after deployment.

## CI/CD Workflow

```mermaid
flowchart TD
    A[Code Changes] --> B[Push to GitHub]
    B --> C[GitHub Actions]
    C --> D[Automated Testing]
    D --> E{Tests Passed?}
    E -->|Yes| F[Build Docker Image]
    E -->|No| G[Stop Pipeline]
    F --> H[Push to Docker Hub]
    H --> I[PowerShell Auto Deployment]
    I --> J[Pull Updated Image]
    J --> K[Replace Existing Container]
    K --> L[Health Check]
    L --> M[Updated Application]
```

## Run the Application Locally

```bash
npm install
npm start
```

Application URL: http://localhost:3000

## Run Automated Tests

```bash
npm test
```

## Run Using Docker

```bash
docker pull dhilip11/cinebook:latest
docker run -d -p 3000:3000 --name cinebook-container dhilip11/cinebook:latest
```

## Automatic Deployment

```powershell
powershell -ExecutionPolicy RemoteSigned -File .\auto-deploy.ps1
```

The PowerShell script checks Docker Hub every 60 seconds, compares image IDs and automatically replaces the existing container when a new image is available.

It also performs an application health check after deployment.

Docker Desktop and the script must remain running.

## Why PowerShell Instead of a Self-Hosted GitHub Runner?

Initially, I considered using a GitHub Actions self-hosted runner to automate local Docker container deployment.

However, since my internship repository is public, connecting a self-hosted runner to my personal computer introduces potential security risks. Depending on workflow configuration, untrusted workflow code could gain access to the local system.

Therefore, I selected a PowerShell-based polling mechanism as an alternative for the local deployment stage.

### Reasons for Choosing PowerShell

- Allows the GitHub repository to remain public.
- Avoids connecting my personal computer directly to a self-hosted GitHub Actions runner.
- Automatically detects and pulls updated Docker images.
- Automatically replaces outdated containers.
- Provides application health verification.
- Requires no additional hosting infrastructure or paid tools.
- Offers a simple and lightweight deployment mechanism.

### Comparison

| Self-Hosted Runner | PowerShell Script |
|---|---|
| Executes GitHub workflow jobs locally | Executes predefined local deployment commands |
| Requires runner registration | No runner registration required |
| Event-driven deployment | Polling-based deployment |
| Requires careful security configuration for public repositories | Limits execution to the configured deployment script |
| Runner must remain online | Script must remain running |

GitHub-hosted runners are still used for automated testing, Docker image building and publishing. PowerShell replaces only the self-hosted runner requirement for local container deployment.

This approach is suitable for a local learning environment, although it still requires trusted Docker images and a running computer.

## GitHub Secrets

The following repository secrets are used for Docker Hub authentication:

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

## Challenges Faced

- Incorrect GitHub Secrets configuration.
- Docker port allocation conflict.
- PowerShell script file path error.
- Docker image availability issue.
- Security considerations when using self-hosted runners with public repositories.

These issues were addressed through debugging, configuration corrections and implementing an alternative local deployment mechanism.

## Screenshots

## Screenshots

### 1. CineBook Application Homepage

![Homepage](screenshots/homepage.png)


### 2. Booking Confirmation

![Booking Confirmation](screenshots/booking-confirmation.png)

### 3. Automated Test Results

![Automated Testing](screenshots/automated-tests.png)

### 4. Successful GitHub Actions CI/CD Pipeline

![GitHub Actions](screenshots/github-actions.png)

### 5. Docker Hub Image Publishing

![Docker Hub](screenshots/docker-hub.png)

### 6. Running Docker Container

![Docker Container](screenshots/docker-container.png)

### 7. PowerShell Automatic Deployment

![Automatic Deployment](screenshots/auto-deployment.png)


## Learning Outcomes

- Understood CI/CD concepts.
- Learned GitHub Actions workflows, jobs and steps.
- Understood GitHub-hosted and self-hosted runners.
- Implemented automated application testing.
- Learned Docker containerization and image publishing.
- Configured secure credential management.
- Implemented polling-based automatic deployment.
- Understood deployment security considerations.
- Gained practical debugging and troubleshooting experience.

## Task Outcome

Successfully implemented an automated CI/CD pipeline that tests, builds and publishes Docker images to Docker Hub, with automatic local container deployment using PowerShell.

The application is a demonstration with in-memory booking storage. Automatic rollback and zero-downtime deployment are not implemented.

## Repository Links

- GitHub: https://github.com/Dhilip1105/Task-1
- Docker Hub: https://hub.docker.com/r/dhilip11/cinebook

---

**Submitted by:** Dhilip C  
**Elevate Labs – DevOps Internship | Task 1**
