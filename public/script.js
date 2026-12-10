
let movies = [];
let bookings = [];
let selectedMovie = null;
let selectedSeats = [];

const get = id => document.getElementById(id);

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

get("show-date").value = localDate;
get("show-date").min = localDate;

async function loadMovies() {
    const response = await fetch("/api/movies");
    movies = await response.json();
    renderMovies();
}

function renderMovies() {
    const search = get("search").value.toLowerCase();
    const language = get("language").value;

    const filtered = movies.filter(movie =>
        movie.title.toLowerCase().includes(search) &&
        (language === "All" || movie.language === language)
    );

    get("movie-list").innerHTML = filtered.map(movie => `
        <article class="movie-card">
            <div class="poster">${movie.icon}</div>
            <div class="movie-info">
                <h2>${movie.title}</h2>
                <p>${movie.genre} • ${movie.language}</p>
                <p>⭐ ${movie.rating}/10</p>
                <div class="price">₹${movie.price}</div>
                <button class="btn" onclick="selectMovie(${movie.id})">
                    Book Tickets
                </button>
            </div>
        </article>
    `).join("") || "<p>No movies found.</p>";
}

function selectMovie(id) {
    selectedMovie = movies.find(movie => movie.id === id);
    selectedSeats = [];

    get("booking-section").hidden = false;
    get("selected-movie").textContent = selectedMovie.title;
    get("message").textContent = "";

    renderSeats();
    get("booking-section").scrollIntoView({
        behavior: "smooth"
    });
}

function renderSeats() {
    const seatGrid = get("seat-grid");
    seatGrid.innerHTML = "";

    if (!selectedMovie) return;

    const occupiedSeats = bookings
        .filter(b =>
            b.movieId === selectedMovie.id &&
            b.date === get("show-date").value &&
            b.showTime === get("show-time").value
        )
        .flatMap(b => b.seats);

    for (const row of ["A", "B", "C", "D"]) {
        for (let number = 1; number <= 8; number++) {
            const seatId = row + number;
            const button = document.createElement("button");

            button.className = "seat";
            button.textContent = seatId;

            if (occupiedSeats.includes(seatId)) {
                button.classList.add("booked");
                button.disabled = true;
            }

            if (selectedSeats.includes(seatId)) {
                button.classList.add("selected");
            }

            button.onclick = () => {
                if (selectedSeats.includes(seatId)) {
                    selectedSeats = selectedSeats.filter(
                        seat => seat !== seatId
                    );
                } else {
                    selectedSeats.push(seatId);
                }

                renderSeats();
            };

            seatGrid.appendChild(button);
        }
    }

    updateTotal();
}

function updateTotal() {
    const total = selectedSeats.length * selectedMovie.price;

    get("seat-count").textContent =
        `${selectedSeats.length} tickets selected`;

    get("total-price").textContent = `₹${total}`;

    get("confirm-btn").disabled =
        selectedSeats.length === 0;
}

async function confirmBooking() {
    if (!selectedMovie || selectedSeats.length === 0) return;

    get("confirm-btn").disabled = true;

    try {
        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                movieId: selectedMovie.id,
                date: get("show-date").value,
                showTime: get("show-time").value,
                seats: selectedSeats
            })
        });

        const result = await response.json();

        if (!response.ok) {
            get("message").textContent = result.message;
            get("message").style.color = "#fb7185";
            selectedSeats = [];
        } else {
            get("message").textContent =
                `Booking confirmed! Ticket ID: ${result.id}`;

            get("message").style.color = "#4ade80";
            selectedSeats = [];
        }

        await loadBookings();
        renderSeats();

    } catch (error) {
        get("message").textContent = "Booking failed. Please try again.";
        updateTotal();
    }
}

async function loadBookings() {
    const response = await fetch("/api/bookings");
    bookings = await response.json();

    const list = get("booking-list");
    list.replaceChildren();

    if (!bookings.length) {
        list.textContent = "No bookings yet. Book your first movie!";
        return;
    }

    bookings.forEach(booking => {
        const ticket = document.createElement("article");
        ticket.className = "ticket";

        const title = document.createElement("h3");
        title.textContent = `🎟️ ${booking.movie}`;
        ticket.appendChild(title);

        const details = [
            `Ticket ID: ${booking.id}`,
            `Date: ${booking.date}`,
            `Show Time: ${booking.showTime}`,
            `Seats: ${booking.seats.join(", ")}`,
            `Total: ₹${booking.total}`,
            "Status: Confirmed"
        ];

        details.forEach(detail => {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            ticket.appendChild(paragraph);
        });

        list.appendChild(ticket);
    });
}

function resetSeats() {
    selectedSeats = [];
    renderSeats();
}

get("search").addEventListener("input", renderMovies);
get("language").addEventListener("change", renderMovies);
get("show-date").addEventListener("change", resetSeats);
get("show-time").addEventListener("change", resetSeats);
get("confirm-btn").addEventListener("click", confirmBooking);

Promise.all([loadMovies(), loadBookings()]).catch(() => {
    get("movie-list").textContent = "Unable to load application data.";
});
