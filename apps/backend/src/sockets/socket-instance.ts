import { Server } from 'socket.io';

let ioInstance: Server;

export function setIo(io: Server) {
  ioInstance = io;
}

export function getIo(): Server {
  if (!ioInstance) {
    // Return a no-op stub so message sending doesn't crash when Socket.IO isn't initialized
    return {
      to: () => ({ emit: () => {} }),
      emit: () => {},
    } as any;
  }
  return ioInstance;
}
