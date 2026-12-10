
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const movies = [
    {
        id: 1,
        title: "Interstellar",
        language: "English",
        genre: "Sci-Fi",
        price: 180,
        rating: 8.7,
        icon: "🚀"
    },
    {
        id: 2,
        title: "Leo",
        language: "Tamil",
        genre: "Action",
        price: 150,
        rating: 7.2,
        icon: "🔥"
    },
    {
        id: 3,
        title: "Inception",
        language: "English",
        genre: "Thriller",
        price: 200,
        rating: 8.8,
        icon: "🌆"
    },
    {
        id: 4,
        title: "Vikram",
        language: "Tamil",
        genre: "Action",
        price: 180,
        rating: 8.3,
        icon: "🎬"
    }
];

const bookings = [];

app.get("/api/movies", (req, res) => {
    res.json(movies);
});

app.get("/api/bookings", (req, res) => {
    res.json(bookings);
});

app.post("/api/bookings", (req, res) => {
    const { movieId, date, showTime, seats } = req.body;

    const movie = movies.find(m => m.id === movieId);
    const validTimes = ["10:00 AM", "02:00 PM", "06:00 PM", "09:30 PM"];
    const validSeats = /^[A-D][1-8]$/;

    if (!movie || typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !validTimes.includes(showTime) ||
        !Array.isArray(seats) || seats.length === 0 ||
        !seats.every(s => typeof s === "string" && validSeats.test(s)) ||
        new Set(seats).size !== seats.length) {
        return res.status(400).json({
            message: "Invalid booking details"
        });
    }

    const alreadyBooked = bookings.some(b =>
        b.movieId === movieId &&
        b.date === date &&
        b.showTime === showTime &&
        b.seats.some(s => seats.includes(s))
    );

    if (alreadyBooked) {
        return res.status(409).json({
            message: "Selected seats are already booked"
        });
    }

    const booking = {
        id: "CB-" + require("crypto").randomUUID().slice(0, 8),
        movieId,
        movie: movie.title,
        date,
        showTime,
        seats,
        total: seats.length * movie.price,
        status: "Confirmed"
    };

    bookings.push(booking);

    res.status(201).json(booking);
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy"
    });
});

if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`CineBook running on port ${PORT}`);
    });
}

module.exports = app;
