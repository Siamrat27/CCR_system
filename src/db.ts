import { PrismaClientExtended } from './extensions/custom-prisma-client';

const prismaClientSingleton = () => {
  return new PrismaClientExtended();
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prismaBase = globalThis.prismaGlobal ?? prismaClientSingleton();

// Export the extended client with soft delete
export const prisma = prismaBase.client;

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prismaBase;
}
