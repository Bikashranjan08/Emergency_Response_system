/**
 * Haversine Formula - Calculate the great-circle distance between two points
 * on the Earth's surface given their latitude and longitude in decimal degrees.
 * 
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
const getDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const toRad = (deg) => deg * (Math.PI / 180);

/**
 * Estimate ETA in minutes based on distance (assumes average speed of 40 km/h for emergency vehicles)
 * @param {number} distanceKm - Distance in kilometers
 * @returns {number} Estimated time in minutes
 */
const estimateETA = (distanceKm) => {
    const avgSpeedKmH = 40;
    return Math.round((distanceKm / avgSpeedKmH) * 60);
};

module.exports = { getDistance, estimateETA };
