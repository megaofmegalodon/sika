type ReferenceListenerCallback<T> = (newValue: T) => void;

interface Reference<T> {
    current: T,
    _listeners: ReferenceListenerCallback<T>[];
    listen(cb: ReferenceListenerCallback<T>): void;
}

export function createRef<T>(initialValue: T): Reference<T> {
    const _listeners: ReferenceListenerCallback<T>[] = [];
    let _currentValue = initialValue;

    return {
        _listeners,

        get current() {
            return _currentValue
        },

        set current(nextValue: T) {
            if (_currentValue === nextValue) return;
            _currentValue = nextValue;

            const listenersLength = _listeners.length;
            for (let i = 0; i < listenersLength; i++) {
                _listeners[i](_currentValue);
            }
        },

        listen(cb) {
            _listeners.push(cb);
        }
    };
}