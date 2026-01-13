const service = require('../services/trips.service');

exports.createTrip = (req, res, next) => {
  try {
    const trip = service.createTrip(req.body);
    res.status(201).json(trip);
  } catch (err) {
    next(err);
  }
};

exports.getTrips = (req, res, next) => {
  try {
    res.json(service.getTrips(req.query));
  } catch (err) {
    next(err);
  }
};

exports.getTripById = (req, res, next) => {
  try {
    res.json(service.getTripById(req.params.tripId));
  } catch (err) {
    next(err);
  }
};

exports.updateTrip = (req, res, next) => {
  try {
    res.json(service.updateTrip(req.params.tripId, req.body));
  } catch (err) {
    next(err);
  }
};

exports.decrementSeats = (req, res, next) => {
  try {
    res.json(service.decrementSeats(req.params.tripId, req.body.seats));
  } catch (err) {
    next(err);
  }
};

exports.incrementSeats = (req, res, next) => {
  try {
    res.json(service.incrementSeats(req.params.tripId, req.body.seats));
  } catch (err) {
    next(err);
  }
};

exports.cancelTrip = (req, res, next) => {
  try {
    service.cancelTrip(req.params.tripId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
