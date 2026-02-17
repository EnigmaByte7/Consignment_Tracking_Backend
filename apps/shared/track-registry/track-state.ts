type LocationPoint = {
  lat: number;
  lng: number;
  timestamp: number;
};

export class TrackState {
  private points: LocationPoint[] = [];
  private velocityEMA = 0;
  private alpha = 0.4; 
  private dropLocation?: { lat: number; lng: number };

  constructor(dropLat?: number, dropLng?: number) {
    if (dropLat && dropLng) {
      this.dropLocation = { lat: dropLat, lng: dropLng };
    }
  }

  setDropLocation(lat: number, lng: number) {
    this.dropLocation = { lat, lng };
  }

  addPoint(lat: number, lng: number, timestamp: number) {
    if (this.points.length > 0) {
      const prev = this.points[this.points.length - 1];

      const distance = this.haversine(prev.lat, prev.lng, lat, lng);
      const timeDiff = (timestamp - prev.timestamp) / 3600000; 

      if (timeDiff > 0) {
        const instantSpeed = distance / timeDiff
        this.velocityEMA =
          this.alpha * instantSpeed +
          (1 - this.alpha) * this.velocityEMA;
      }
    }

    this.points.push({ lat, lng, timestamp });

    if (this.points.length > 5) {
      this.points.shift();
    }
  }

  getETA(): number | null {
    if (!this.dropLocation || this.velocityEMA <= 0) return null;

    const latest = this.points[this.points.length - 1];
    if (!latest) return null;

    const distance = this.haversine(
      latest.lat,
      latest.lng,
      this.dropLocation.lat,
      this.dropLocation.lng
    );

    const etaHours = distance / this.velocityEMA;
    return etaHours * 60; 
  }

  private haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
