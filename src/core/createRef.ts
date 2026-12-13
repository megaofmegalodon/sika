type ReferenceListenerCallback = () => void;

export interface Reference<T> {
    current: T,
    _listeners: (ReferenceListenerCallback | null)[];

    _listen(cb: ReferenceListenerCallback): void;
    unlistenAll(): void;
}

export function createRef<T>(initialValue: T): Reference<T> {
    const _listeners: (ReferenceListenerCallback | null)[] = [];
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
                const cb = _listeners[i];
                if (cb) cb();
            }
        },

        unlistenAll() {
            const listenersLength = _listeners.length;
            for (let i = 0; i < listenersLength; i++) _listeners[i] = null;
            _listeners.length = 0;
        },

        _listen(cb) {
            _listeners.push(cb);
        }
    };
}