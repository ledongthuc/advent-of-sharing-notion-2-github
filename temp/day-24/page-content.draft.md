[

Cache problem - cache penetration

Cache penetration is one of problem we should consider first when utilizing cache in our application.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Ffavicon.png?table=block&id=e4195e86-3ba3-4c31-9b58-692888ac1a48&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://blogs.sonht.io.vn/posts/240702-cache-penetration

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Flarge-preview.png?table=block&id=e4195e86-3ba3-4c31-9b58-692888ac1a48&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=500&userId=&cache=v2)





](https://blogs.sonht.io.vn/posts/240702-cache-penetration)

Cache is one of the most important part when building highly available application. It provides a high-performance way to get frequently accessed data and reduce traffic to our database.

Cache penetration is one of very first problem we should consider when utilizing cache in our application.

### What is cache penetration?

This is a scenario where data to be searched doesn't exist in our database and those empty data is not cached as well, so database always gets hit on every search on same resource and even cause it to crash.

### Example

This is one simple way we often cache in our application.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fcache-penetration-1.png?table=block&id=09f2b8c5-ab94-479a-87ab-40b856afcd11&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Whenever request comes, we will search in cache first. If existed, we return data. Otherwise, we will find in our database, and then cache it and return data. So every following request on the same resource will hit cache instead of our database.

But let's imagine that when data is not found in cache, and data is not found in database as well.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fcache-penetration-2.png?table=block&id=d4d5a6a2-ff58-451c-a378-bcd7b7c0b574&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Since the queried data is empty, we may think that "Well no data? Nothing to cache" and we just simply return data to client, then every following request on the same resource will hit our database and yep, that's the problem we have mentioned above.

### Solution

Easiest solution here is we will cache those empty data as well. Remember to set ttl properly.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fcache-penetration-3.png?table=block&id=38a46d99-d3fe-4df9-9cf6-d875dbbd0b34&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

### Conclusion

This problem seems simple but we often don't care about it in real cases. Be aware of cache problems will help us to build a better application. So hope this post will help.

### Reference

[Tips Javascript](https://www.youtube.com/watch?v=_15A-fkBP7o)