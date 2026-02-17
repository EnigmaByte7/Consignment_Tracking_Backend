class SocketRegistry {
  private riders = new Map<string, string>();
  private users = new Map<string, string>();

  registerRider(riderId: string, socketId: string) {
    this.riders.set(riderId, socketId);
  }

  getRiderSocket(riderId: string) {
    return this.riders.get(riderId);
  }

  removeSocket(socketId: string) {
    for (const [riderId, id] of this.riders.entries()) {
      if (id === socketId) this.riders.delete(riderId);
    }
    for (const [userId, id] of this.users.entries()) {
      if (id === socketId) this.users.delete(userId);
    }
  }
}

export const socketRegistry = new SocketRegistry();
