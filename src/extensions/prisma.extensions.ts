import { Prisma } from '@prisma/client';

//extension for soft delete
export const softDelete = Prisma.defineExtension({
  name: 'softDelete',
  model: {
    $allModels: {
      async delete<M, A>(
        this: M,
        where: Prisma.Args<M, 'delete'>['where'],
      ): Promise<Prisma.Result<M, A, 'update'>> {
        const context = Prisma.getExtensionContext(this);

        return (context as any).update({
          where,
          data: {
            deleted_at: new Date(),
          },
        });
      },
    },
  },
});

//extension for soft delete Many
export const softDeleteMany = Prisma.defineExtension({
  name: 'softDeleteMany',
  model: {
    $allModels: {
      async deleteMany<M, A>(
        this: M,
        where: Prisma.Args<M, 'deleteMany'>['where'],
      ): Promise<Prisma.Result<M, A, 'updateMany'>> {
        const context = Prisma.getExtensionContext(this);

        return (context as any).updateMany({
          where,
          data: {
            deleted_at: new Date(),
          },
        });
      },
    },
  },
});

//extension for filtering soft deleted rows from queries
export const filterSoftDeleted = Prisma.defineExtension({
  name: 'filterSoftDeleted',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        if (
          operation === 'findUnique' ||
          operation === 'findFirst' ||
          operation === 'findMany' ||
          operation === 'update' ||
          operation === 'updateMany' ||
          operation === 'count' ||
          operation === 'aggregate' ||
          operation === 'groupBy'          
        ) {
          args.where = { ...args.where, deleted_at: null };
          return query(args);
        }
        return query(args);
      },
    },
  },
});

//extension to find records including soft deleted
export const findWithDeleted = Prisma.defineExtension({
  name: 'findWithDeleted',
  model: {
    $allModels: {
      async findManyWithDeleted<M, A>(
        this: M,
        args?: Prisma.Args<M, 'findMany'>
      ): Promise<Prisma.Result<M, A, 'findMany'>> {
        const context = Prisma.getExtensionContext(this);
        // Call the base findMany without the filter
        return (context as any).$parent.$parent.$parent.$parent.findMany(args);
      },
      
      async findFirstWithDeleted<M, A>(
        this: M,
        args?: Prisma.Args<M, 'findFirst'>
      ): Promise<Prisma.Result<M, A, 'findFirst'>> {
        const context = Prisma.getExtensionContext(this);
        return (context as any).$parent.$parent.$parent.$parent.findFirst(args);
      },
    },
  },
});

//extension to restore soft deleted records
export const restoreSoftDeleted = Prisma.defineExtension({
  name: 'restoreSoftDeleted',
  model: {
    $allModels: {
      async restore<M, A>(
        this: M,
        where: Prisma.Args<M, 'update'>['where'],
      ): Promise<Prisma.Result<M, A, 'update'>> {
        const context = Prisma.getExtensionContext(this);
        // Update without the deletedAt filter by using raw update
        return (context as any).$parent.$parent.$parent.$parent.update({
          where,
          data: { deletedAt: null }, // Use camelCase
        });
      },
      
      async restoreMany<M, A>(
        this: M,
        where?: Prisma.Args<M, 'updateMany'>['where'],
      ): Promise<Prisma.Result<M, A, 'updateMany'>> {
        const context = Prisma.getExtensionContext(this);
        return (context as any).$parent.$parent.$parent.$parent.updateMany({
          where,
          data: { deletedAt: null }, // Use camelCase
        });
      },
    },
  },
});