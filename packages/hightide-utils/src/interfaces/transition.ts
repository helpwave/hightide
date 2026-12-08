export type TransitionFunction<T, C, E> = (state: T, constraints: C, event: E) => T
