// In-memory mock database for development
// This is a simple in-memory implementation that doesn't persist data

const mockData: Record<string, any[]> = {
  users: [],
  user_resumes: [],
  user_github_repos: [],
  optimization_history: [],
  sessions: [],
};

export const db = {
  select: () => ({
    from: (table: any) => ({
      where: (condition: any) => ({
        orderBy: (orderBy: any) => ({
          limit: (limit: number) => Promise.resolve([]),
        }),
        orderBy: (orderBy: any) => ({
          limit: (limit: number) => Promise.resolve([]),
        }),
      }),
      where: (condition: any) => Promise.resolve([]),
      orderBy: (orderBy: any) => ({
        limit: (limit: number) => Promise.resolve([]),
      }),
    }),
  }),
  insert: (table: any) => ({
    values: (values: any) => ({
      onConflictDoUpdate: (opts: any) => ({
        target: undefined,
        set: {},
        returning: () => Promise.resolve([values]),
      }),
      returning: () => Promise.resolve([values]),
    }),
  }),
  update: (table: any) => ({
    set: (values: any) => ({
      where: (condition: any) => ({
        returning: () => Promise.resolve([values]),
      }),
    }),
  }),
  delete: (table: any) => ({
    where: (condition: any) => Promise.resolve(undefined),
  }),
} as any;
