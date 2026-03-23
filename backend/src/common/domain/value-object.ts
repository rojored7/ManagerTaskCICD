/**
 * Base abstract class for value objects
 * Value objects are immutable and compared by their values
 */
export abstract class ValueObject<T = any> {
  /**
   * Returns the components used for equality comparison
   * @returns Array of values that define the value object's identity
   */
  protected abstract getEqualityComponents(): any[];

  /**
   * Checks if this value object equals another
   * @param vo The value object to compare with
   * @returns true if equal, false otherwise
   */
  public equals(vo?: ValueObject<T>): boolean {
    if (vo === null || vo === undefined) {
      return false;
    }

    if (vo.constructor !== this.constructor) {
      return false;
    }

    const thisComponents = this.getEqualityComponents();
    const otherComponents = vo.getEqualityComponents();

    if (thisComponents.length !== otherComponents.length) {
      return false;
    }

    return thisComponents.every((component, index) => {
      const otherComponent = otherComponents[index];

      if (component === otherComponent) {
        return true;
      }

      // Handle nested value objects
      if (
        component?.equals &&
        typeof component.equals === 'function' &&
        otherComponent?.equals &&
        typeof otherComponent.equals === 'function'
      ) {
        return component.equals(otherComponent);
      }

      // Handle arrays
      if (Array.isArray(component) && Array.isArray(otherComponent)) {
        return (
          component.length === otherComponent.length &&
          component.every((item, i) => {
            const otherItem = otherComponent[i];
            if (item?.equals && typeof item.equals === 'function') {
              return item.equals(otherItem);
            }
            return item === otherItem;
          })
        );
      }

      // Handle objects
      if (typeof component === 'object' && typeof otherComponent === 'object') {
        const componentKeys = Object.keys(component);
        const otherKeys = Object.keys(otherComponent);

        if (componentKeys.length !== otherKeys.length) {
          return false;
        }

        return componentKeys.every((key) => {
          const value = component[key];
          const otherValue = otherComponent[key];

          if (value?.equals && typeof value.equals === 'function') {
            return value.equals(otherValue);
          }
          return value === otherValue;
        });
      }

      return false;
    });
  }

  /**
   * Creates a shallow clone of the value object
   * Since value objects are immutable, this returns the same instance
   * @returns The value object instance
   */
  public clone(): this {
    return this;
  }
}