Understanding Streaming by Building a Simple One
------------------------------------------------

[

Understanding Streaming by Building a Simple One

Learn how streaming works by building a simple streaming server

![](/image/https%3A%2F%2Fan.cyou%2Ffavicon.png?table=block&id=fac569c0-fc2b-44b3-94ba-e8544f8daf6b&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://an.cyou/blog/understanding-streaming-by-building-a-simple-one

![](https://ogcool.vercel.app/templates/v1/tpl_TnllPg0CkP?d=eyJtb2RpZmljYXRpb25zIjpbeyJuYW1lIjoiVGV4dCIsInRleHQiOiJVbmRlcnN0YW5kaW5nIFN0cmVhbWluZyBieSBCdWlsZGluZyBhIFNpbXBsZSBPbmUifV19&sdk=ogcool%400.1.10)





](https://an.cyou/blog/understanding-streaming-by-building-a-simple-one)

You’ve probably heard about streaming before. With the rise of AI, React RSC, and other new technologies, streaming is becoming more and more popular.

But what exactly is streaming? How does it work? Many developers use it when building applications, but not everyone understands how it actually works under the hood.

In this article, I’ll build a simple streaming server that works similarly to RSC.

### What is Streaming?

According to the [Streams Standard](https://streams.spec.whatwg.org/#intro):

> Large swathes of the web platform are built on streaming data: that is, data that is created, processed, and consumed in an incremental fashion, without ever reading all of it into memory.

Simply put, streaming is a way to handle data by sending it in chunks, instead of all at once, like this:

​

Not only less data to load at a time, but also providing a way to real-time getting new data from server in the same request, the most used case we all know is the text completion from AI.

### 

Transfer-Encoding: chunked

This header is the key to making streaming work. By setting this header, the server sends data in chunks instead of all at once.

​

> Data is sent in a series of chunks. Content can be sent in streams of unknown size to be transferred as a sequence of length-delimited buffers, so the sender can keep a connection open, and let the recipient know when it has received the entire message

Read more about 

Transfer-Encoding: chunked

 at [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding#chunked).

#### So how does RSC leverage this to make their streaming works? Specifically how does 

<Suspense>

 works?

RSC uses streaming to progressively render components and send them to the client. When a component is wrapped in 

<Suspense>

, React can start streaming the HTML for other components while waiting for the suspended component to load.

Here’s how it works under the hood:

When React encounters a 

<Suspense>

 boundary, it renders a loading fallback initially

The suspended component (e.g. one fetching data) continues processing on the server

Once the component is ready, React streams the HTML for that component as a new chunk

Special JavaScript instructions are included to replace the loading state (aka the fallback) with the new content

For example, here is what the server sends to the client (simplified form):

first chunk:

​

loading data… e.g for 2 seconds

second chunk:

​

The second chunk run a script to replace the loading state with the new content, this is how RSC works under the hood.

The real RSC is more complex, but the core idea is the same, you can look at the [Playground](https://demystifying-rsc.vercel.app/server-components/streaming/) for more details.

### Build a Simple Streaming Server

If previous section is feel a bit abstract, let’s build a simple streaming server to understand how it works.

We are known how RSC works under the hood, so we can build a simple streaming server to simulate the RSC.

Let’s start with a simple server that returns a 

Hello World

 message, I use [Hono](https://hono.dev/) in this example as it’s support running in the browser.

​

Let’s make it more complex, add a 

Loading...

 message when the server is loading.

​

Let’s make it more complex, add a skeleton loading state and multiple components.

​

In real-world implementations, we need to handle many additional concerns, but this example demonstrates the core concepts of streaming responses.

Tips: Hono provides built-in support for streaming JSX components, under the hood it uses the same technique with the previous example, making it easier to write streaming HTML responses. here is an example:

​

### Conclusion

In this article, we built a simple streaming server to understand how streaming works.

We also learned how RSC leverages streaming to progressively render components and send them to the client.

The future is bright with AI and streaming makes it more possible.

Happy coding!