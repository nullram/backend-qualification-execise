export class ExecutionCache<TInputs extends Array<unknown>, TOutput> {
  private readonly cache = new Map<string, Promise<TOutput>>();

  constructor(private readonly handler: (...args: TInputs) => Promise<TOutput>) {}
  
  async fire(key: string, ...args: TInputs): Promise<TOutput> {
    const existingPromise = this.cache.get(key);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = this.handler(...args);
    this.cache.set(key, promise);

    return promise;
  }
}
