type ReferenceListener = {
    ping(): void;
    unlisten(): void;
};

export interface Reference<T> {
    current: T,
    _listeners: (ReferenceListener | null)[];

    _listen(cb: ReferenceListener): void;
    unlistenAll(): void;
}

export function createRef<T>(initialValue: T): Reference<T> {
    const _listeners: (ReferenceListener | null)[] = [];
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
                if (cb) cb.ping();
            }
        },

        unlistenAll() {
            const listenersLength = _listeners.length;
            for (let i = 0; i < listenersLength; i++) {
                const cb = _listeners[i];
                if (cb) cb.unlisten();
                _listeners[i] = null;
            }

            _listeners.length = 0;
        },

        _listen(cb) {
            _listeners.push(cb);
        }
    };
}