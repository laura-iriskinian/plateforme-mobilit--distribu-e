/**

 * Validate the dates of a trip.

 * @throws {AppError} if arrivalTime is not after departureTime

 * @param {Object} data - the trip data to validate

 */
const { v4: uuid } = require('uuid');
const { trips } = require('../data/trips.store');
const AppError = require('../errors/AppError');

function validateTrip(data) {
  if (new Date(data.arrivalTime) <= new Date(data.departureTime)) {
    throw new AppError({
      status: 400,
      error: 'INVALID_DATES',
      message: 'arrivalTime doit être après departureTime'
    });
  }
}

exports.createTrip = (data) => {
  validateTrip(data);

  const trip = {
    id: uuid(),
    origin: data.origin,
    destination: data.destination,
    departureTime: data.departureTime,
    arrivalTime: data.arrivalTime,
    totalSeats: data.totalSeats,
    availableSeats: data.totalSeats,
    price: data.price,
    steps: data.steps || [],
    createdAt: new Date(),
    status: 'ACTIVE'
  };

  trips.push(trip);
  return trip;
};

exports.getTrips = (query) => {
  let result = trips.filter(t => t.status === 'ACTIVE');

  if (query.origin) result = result.filter(t => t.origin === query.origin);
  if (query.destination) result = result.filter(t => t.destination === query.destination);
  if (query.minSeats) result = result.filter(t => t.availableSeats >= Number(query.minSeats));

  return result;
};

exports.getTripById = (id) => {
  const trip = trips.find(t => t.id === id);
  if (!trip) throw new AppError({ status: 404, error: 'TRIP_NOT_FOUND', message: 'Trajet introuvable' });
  return trip;
};

exports.updateTrip = (id, data) => {
  const trip = exports.getTripById(id);
  const reservedSeats = trip.totalSeats - trip.availableSeats;

  if (data.totalSeats && data.totalSeats < reservedSeats) {
    throw new AppError({
      status: 400,
      error: 'SEATS_ALREADY_RESERVED',
      message: 'Impossible de réduire le nombre de places'
    });
  }

  Object.assign(trip, data);
  return trip;
};

exports.decrementSeats = (id, seats = 1) => {
  const trip = exports.getTripById(id);

  if (trip.availableSeats < seats) {
    throw new AppError({
      status: 400,
      error: 'NO_AVAILABLE_SEATS',
      message: 'Plus assez de places disponibles',
      details: { requested: seats, available: trip.availableSeats }
    });
  }

  trip.availableSeats -= seats;
  return { availableSeats: trip.availableSeats };
};

exports.incrementSeats = (id, seats = 1) => {
  const trip = exports.getTripById(id);
  trip.availableSeats += seats;
  return { availableSeats: trip.availableSeats };
};

exports.cancelTrip = (id) => {
  const trip = exports.getTripById(id);
  if (trip.status === 'CANCELED') {
    throw new AppError({ status: 400, error: 'TRIP_ALREADY_CANCELED', message: 'Ce trajet est déjà annulé' });
  }
  trip.status = 'CANCELED';
};
