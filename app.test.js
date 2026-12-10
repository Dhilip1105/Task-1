
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./app");

let server;
let baseURL;

before(async () => {
    await new Promise(resolve => {
        server = app.listen(0, "127.0.0.1", resolve);
    });

    baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise(resolve => server.close(resolve));
});

async function bookTicket(data) {
    return fetch(`${baseURL}/api/bookings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
}

// Test 1: Homepage
test("Homepage loads successfully", async () => {
    const response = await fetch(baseURL);
    assert.equal(response.status, 200);

    const html = await response.text();
    assert.ok(html.includes("CineBook"));
});

// Test 2: Server health
test("Health endpoint is working", async () => {
    const response = await fetch(`${baseURL}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        status: "healthy"
    });
});

// Test 3: Movie listing
test("Movie API returns four movies", async () => {
    const response = await fetch(`${baseURL}/api/movies`);
    const movies = await response.json();

    assert.equal(response.status, 200);
    assert.equal(movies.length, 4);
});

const bookingData = {
    movieId: 1,
    date: new Date().toISOString().split("T")[0],
    showTime: "10:00 AM",
    seats: ["A1", "A2"]
};

// Test 4: Ticket booking
test("Movie ticket booking is successful", async () => {
    const response = await bookTicket(bookingData);
    const booking = await response.json();

    assert.equal(response.status, 201);
    assert.equal(booking.status, "Confirmed");
    assert.ok(booking.id);
});

// Test 5: Price calculation
test("Ticket price calculation is correct", async () => {
    const response = await bookTicket({
        ...bookingData,
        seats: ["B1", "B2", "B3"]
    });

    const booking = await response.json();

    assert.equal(response.status, 201);
    assert.equal(booking.total, 540);
});

// Test 6: Duplicate booking
test("Duplicate seat booking is prevented", async () => {
    const response = await bookTicket(bookingData);

    assert.equal(response.status, 409);
});

// Test 7: Invalid movie
test("Invalid movie booking is rejected", async () => {
    const response = await bookTicket({
        ...bookingData,
        movieId: 999
    });

    assert.equal(response.status, 400);
});

// Test 8: Empty seat selection
test("Booking without seats is rejected", async () => {
    const response = await bookTicket({
        ...bookingData,
        seats: []
    });

    assert.equal(response.status, 400);
});

// Test 9: Invalid seat
test("Invalid seat number is rejected", async () => {
    const response = await bookTicket({
        ...bookingData,
        seats: ["Z99"]
    });

    assert.equal(response.status, 400);
});

// Test 10: Booking history
test("Booking history is available", async () => {
    const response = await fetch(`${baseURL}/api/bookings`);
    const bookings = await response.json();

    assert.equal(response.status, 200);
    assert.equal(bookings.length, 2);
});
