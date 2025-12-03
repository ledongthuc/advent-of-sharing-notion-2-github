[

My lesson learned with distributed lock

Distributed lock really helps me to solve my issues, but it doesn't mean the issue will be solved immediately if I use distributed lock.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Ffavicon.png?table=block&id=f655d49f-1e84-46a1-ac2d-3a10f569684d&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://blogs.sonht.io.vn/posts/240902-my-lesson-learned-with-distributed-lock

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Flarge-preview.png?table=block&id=f655d49f-1e84-46a1-ac2d-3a10f569684d&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=500&userId=&cache=v2)





](https://blogs.sonht.io.vn/posts/240902-my-lesson-learned-with-distributed-lock)

Distributed lock really helps me to solve my issues, but it doesn't mean the issue will be solved immediately if I use distributed lock.

Distributed lock really helps me to solve my issues, but it doesn't mean the issue will be solved immediately if I use distributed lock.

### System Overview

Okay. Image that, Im working on the feature that distributes voucher to user. Like, if user signs up, they will receive the voucher item. The flow is simplified as the picture below.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-1.png?table=block&id=d4b5c6b1-2921-447d-a1ff-4bbd5b420b13&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

(1) Mobile calls 

signup

 API to 

Auth Service

.

(2) 

Auth Service

 does its stuff then pushes message to queue. The message will be 

{"user\_id": <user\_id>}

.

(3) The message then will be consumed by 

Voucher Service

 to distribute the voucher to user.

(4) Finally, send notification to user to tell that their voucher is ready to use.

So the input is 

user\_id

 and the output is voucher item distributed to user.

Let's see how 

Voucher Service

 distributes voucher item to user. In real world, this service is so complicated that none of us really knows how it works hahaha, but just imagine that we have one table called 

voucher\_item

.

voucher\_item

id

user\_id

code

1

1

BV1LN2KJ

2

null

ASXKKQRG

If 

user\_id

 is not null (eg: 1), it means 

user 1

 already claims voucher item, in this case 

user 1

 has 

voucher item 1

. Otherwise, the voucher is waiting for being claimed.

So when 

Voucher Service

 consumes message, it will query the first valid voucher which has 

{user\_id: null}

 and then updates that voucher with corresponding 

user\_id

. Done.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-2.png?table=block&id=79a4ac09-9da0-4681-b3ee-a2563d04b2cf&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

### Scenario

I receive my task related to voucher, but it's not about signup. It's about employee import, like, admin will import list of employees into system and then give all of them vouchers. Actually, it's quite the same as the signup feature, but the input now will be array of users instead of one user.

But, as I said, the 

Voucher Service

 is too complicated, it's not smart to implement another function to handle that. The easiest way that I come up with is, I will push a bunch of message into queue. Let's say, admin imports 10 users from 1 to 10, so we will push 10 separate messages into queue to utilize available logic.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-3.png?table=block&id=3e31ac99-1a50-44f3-8102-7138bcadc472&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Okay, let's keep other steps (3),(4) as now, no need to change anything. We have queue, messages will be handled sequentially. I test that on my local machine and it works perfectly, let's ask QA team to test. Hahaha easy easy.

But then, "Nah, please fix that. It doesn't work on dev env", QA team said.

dev env is the env that QA uses for testing.

### What's wrong here?

Based on QA team's actual result, they test with only 2 employees:

employees

id

1

2

user 1

 doesn't receive voucher, but receives notification.

user 2

 receives voucher, but doesn't receive notification.

Hey hey, are you kidding me? Sounds magic here. But I tested and it worked perfectly on my local machine, right.

Let's see. If 

user 1

 already receives notification, it means, the voucher is already claimed by 

user 1

 (see the logic flow above). But somehow, 

user 2

 claims the voucher of 

user 1

. Then I realize that, the biggest differences between my local machine and dev env is that dev env has 2 pods of 

Voucher Service

 (auto scaling). Okay, let's update the diagram.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-4.png?table=block&id=cfae9d66-3e4d-408d-8313-477db61e9349&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Much clearer now. 2 messages can be handled almost at the same time, and 2 message handlers can point to the same voucher item.

1st message is consumed, it gets 

voucher\_item 1

 from database.

2nd message is consumed right after that, it gets 

voucher\_item 1

 database from too since 1st message is still in progress.

1st message finishes handling, update 

voucher\_item 1

 with 

user 1

. Then send notification to 

user 1

.

2st message finishes handling, update 

voucher\_item 1

 with 

user 2

. But I'm still not sure why 

user 2

 doesn't receive notification.

Okay, now our issue is, 2 processes both get access to the same resource. Definitely, distributed lock will save us in this case.

Actually, I intended to implement distributed lock by myself using Redis setnx but then I was recommended using [Redlock(opens in a new tab)](https://redis.io/docs/latest/develop/use/patterns/distributed-locks/) which works perfectly with multiple Redis nodes.

Let's apply lock into 

Voucher Service

. We can easily find [nodejs redlock package(opens in a new tab)](https://www.npmjs.com/package/redlock) and install.

But where should I put the lock? Hmm, it should be placed right after getting voucher item from database, since we can use 

voucher\_item.id

 as key of redlock.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-5.png?table=block&id=8d3b4e53-7207-4342-ba1f-3207c8e6c218&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

1st message is consumed, it gets 

voucher\_item 1

. It tries to acquire the lock 

voucher\_item:1

 and hold it.

2nd message is consumed, it gets 

voucher\_item 1

. It tries to acquire the lock 

voucher\_item:1

 but gets failed since it's being held by 1st. Okay, that's our expected result. We can choose retry message or abort it, it's up to each scenario.

After 1st message finishes, let's release the lock. Sounds good. Commit code and assign to QA team again.

One more time, QA said "Nah sir, the issue is still happening. Please fix that."

### What's wrong again?

Is redlock lying me? Nah. Let's see what happens. Since 2 messages can be handled almost at the same time, I come up with this theory.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-6.png?table=block&id=cc6b069c-41b8-4603-9193-af5b8e9e17fc&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

1st message is consumed, it gets 

voucher\_item 1

 and hold lock.

2nd message is consumed, it gets 

voucher\_item 1

 right before 1st finishes updating 

voucher\_item 1

.

1st finishes handling, it releases the lock.

2nd then acquires lock and then updates 

voucher\_item 1

.

Yahhhhhh. Seems reasonable. It's because the process that acquires lock and update voucher item happens too fast.

Okay. let's give it some extra time before releasing the lock and the issue should be solved now.

![](/image/https%3A%2F%2Fblogs.sonht.io.vn%2Fimages%2Fmy-lesson-learned-with-distributed-lock-7.png?table=block&id=52b205a2-6def-4309-a934-c12dc52e17e4&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

I change the lock release time from 

t1

 to 

t2

. But you may wonder, what should the gap (t2 - t1) be? I think it should be at least equal to the execution time of logic between acquiring lock and releasing lock. For example, the logic above takes 10ms to acquired lock + update voucher item + release lock, then t2 - t1 should >= 10ms.

### Conclusion

That's all I want to share. The lesson learned here is, should choose the lock release time carefully, it will save your life.

### Reference

[Redlock](https://redis.io/docs/latest/develop/use/patterns/distributed-locks/)