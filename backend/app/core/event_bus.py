import asyncio
from collections import defaultdict
from typing import Any, Callable, Coroutine


class AsyncEventBus:
    """
    In-memory asynchronous pub/sub event bus.
    Facilitates decoupled event propagation between physics simulation,
    sensor updates, and WebSocket streaming clients.
    """

    def __init__(self):
        self._subscribers: dict[str, list[Callable[[Any], Coroutine[Any, Any, None]]]] = defaultdict(list)

    def subscribe(self, topic: str, callback: Callable[[Any], Coroutine[Any, Any, None]]) -> None:
        self._subscribers[topic].append(callback)

    def unsubscribe(self, topic: str, callback: Callable[[Any], Coroutine[Any, Any, None]]) -> None:
        if topic in self._subscribers and callback in self._subscribers[topic]:
            self._subscribers[topic].remove(callback)

    async def publish(self, topic: str, data: Any) -> None:
        if topic not in self._subscribers:
            return
        tasks = [asyncio.create_task(handler(data)) for handler in self._subscribers[topic]]
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)


event_bus = AsyncEventBus()
