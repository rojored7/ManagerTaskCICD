export abstract class ValueObject<T> {
  protected readonly _value: T;

  protected constructor(value: T) {
    this._value = value;
    Object.freeze(this);
  }

  get value(): T {
    return this._value;
  }

  public equals(vo?: ValueObject<T>): boolean {
    if (vo === null || vo === undefined) {
      return false;
    }
    if (vo._value === undefined) {
      return false;
    }
    return JSON.stringify(this._value) === JSON.stringify(vo._value);
  }

  public toString(): string {
    if (typeof this._value === 'string') {
      return this._value;
    }
    return JSON.stringify(this._value);
  }
}
