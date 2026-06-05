import * as crypto from 'crypto';

export class ObjectId {
  private data: Buffer;
  private static readonly RANDOM = crypto.randomBytes(4);
  private static counter = crypto.randomInt(0, 0xffffff);

  constructor(type: number, timestamp: number) {
    this.data = Buffer.alloc(14);

    // Byte 0: type
    this.data.writeUInt8(type & 0xff, 0);
    // Bytes 1-6: timestamp (48-bit Big-Endian)
    this.data.writeUIntBE(timestamp, 1, 6);
    // Bytes 7-10: process-fixed random value
    ObjectId.RANDOM.copy(this.data as unknown as Uint8Array, 7);
    // Bytes 11-13: incrementing counter
    this.data.writeUIntBE(ObjectId.counter, 11, 3);

    ObjectId.counter = (ObjectId.counter + 1) % 0x1000000;
  }

  static generate(type?: number): ObjectId {
    return new ObjectId(type ?? 0, Date.now());
  }
  
  toString(encoding?: 'hex' | 'base64'): string {
    return this.data.toString(encoding ?? 'hex');
  }
}