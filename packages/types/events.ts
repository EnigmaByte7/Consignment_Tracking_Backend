
export interface OrderCreatedEvent {
  orderId: string;
  userId: string;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
}

export interface OrderAssignedEvent {
  orderId: string;
  riderId: string;
}

export interface RiderLocationEvent {
  riderId: string;
  lat: number;
  lng: number;
}
