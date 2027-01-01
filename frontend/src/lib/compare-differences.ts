const IGNORED_PROPS = new Set(['key', 'className', 'place', 'target', 'rel', 'style', 'aria-hidden']);

function stableObjectKey(value: Record<string, unknown>): string {
  return Object.keys(value)
    .sort()
    .map(key => `${key}:${displayValueKey(value[key])}`)
    .join(',');
}

interface ElementLike {
  type: unknown;
  props: Record<string, unknown>;
}

function isElementLike(value: unknown): value is ElementLike {
  return typeof value === 'object' && value !== null
    && '$$typeof' in value && 'type' in value && 'props' in value;
}

function isRenderedChild(value: unknown): boolean {
  if (value === null || value === undefined || typeof value === 'boolean') return false;
  return !(typeof value === 'string' && value.trim() === '');
}

function hasRenderedChildren(children: unknown): boolean {
  if (Array.isArray(children)) return children.some(isRenderedChild);
  return isRenderedChild(children);
}

function childrenDisplayKey(children: unknown): string {
  if (Array.isArray(children)) {
    return children.filter(isRenderedChild).map(displayValueKey).join('|');
  }
  return displayValueKey(children);
}

function elementKey(element: ElementLike): string {
  const props = element.props;
  if (props.children !== undefined && hasRenderedChildren(props.children)) {
    const childrenKey = childrenDisplayKey(props.children);
    const title = props.title !== undefined ? `|t:${displayValueKey(props.title)}` : '';
    const href = props.href !== undefined ? `|h:${displayValueKey(props.href)}` : '';
    return `e:${childrenKey}${title}${href}`;
  }
  const entries = Object.keys(props)
    .filter(key => !IGNORED_PROPS.has(key) && !(key === 'children' && !hasRenderedChildren(props.children)))
    .sort()
    .map(key => `${key}=${displayValueKey(props[key])}`);
  const typeName = typeof element.type === 'function' ? element.type.name : String(element.type);
  return `e:${typeName}(${entries.join(',')})`;
}

export function displayValueKey(value: unknown): string {
  if (value === null || value === undefined) return 's:-';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return `s:${trimmed === '' ? '-' : trimmed}`;
  }
  if (typeof value === 'number') return `n:${value}`;
  if (typeof value === 'boolean') return `b:${value}`;
  if (Array.isArray(value)) return `a:[${value.map(displayValueKey).join(',')}]`;
  if (isElementLike(value)) return elementKey(value);
  if (typeof value === 'object') return `o:${stableObjectKey(value as Record<string, unknown>)}`;
  return String(value);
}

export function hasRowDifferences(values: unknown[]): boolean {
  if (values.length < 2) return false;
  const first = displayValueKey(values[0]);
  return values.slice(1).some(value => displayValueKey(value) !== first);
}
