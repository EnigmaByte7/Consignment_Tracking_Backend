import { TrackState } from "./track-state";
class TrackRegistry {
  private riders = new Map<string, TrackState>();

  createForRider(riderId: string, dropLat: number, dropLng: number) {
    const state = new TrackState(dropLat, dropLng);
    this.riders.set(riderId, state);
  }

  get(riderId: string) {
    return this.riders.get(riderId);
  }

  remove(riderId: string) {
    this.riders.delete(riderId);
  }
}

export const trackRegistry = new TrackRegistry();
