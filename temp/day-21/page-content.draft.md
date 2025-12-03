[

Deploy Go lên Vercel và làm ứng dụng hóng hớt | Huy's Blog

Có thể bạn biết rồi, ngoài JavaScript, TypeScript, NodeJS, Next.js các kiểu ra thì Vercel còn hỗ trợ deploy cả Go nữa.

![](/image/https%3A%2F%2Fnotes.huy.rocks%2Fapple-touch-icon.png?table=block&id=a409bc21-8215-430d-886b-127cb83525c9&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://notes.huy.rocks/posts/go-on-vercel.html

![](/image/https%3A%2F%2Fnotes.huy.rocks%2Fimg%2Fdefault.jpg?table=block&id=a409bc21-8215-430d-886b-127cb83525c9&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=500&userId=&cache=v2)





](https://notes.huy.rocks/posts/go-on-vercel.html)

Trước tiên, là nội dung chính đúng như tiêu đề:

Có thể bạn biết rồi, ngoài JavaScript, TypeScript, NodeJS, Next.js các kiểu ra thì Vercel còn hỗ trợ [deploy cả Go nữa](https://vercel.com/docs/functions/runtimes/go).

Mặc định code được deploy trên Vercel sẽ sử dụng môi trường Node.js, nhưng nếu Vercel detect được file 

go.mod

 trong project root của bạn, thì nó sẽ chuyển qua Go runtime. Mỗi một file 

\*.go

 trong thư mục 

/api

 của bạn sẽ là một API endpoint (với điều kiện là file đó có export một function kiểu [HandlerFunc](https://golang.org/pkg/net/http/#HandlerFunc)).

Ví dụ với cấu trúc thư mục sau:

​

Lưu ý là các endpoint này có thể được request với bất kỳ method gì, nếu muốn giới hạn từng method với từng endpoint cụ thể thì bạn phải kiểm tra trong handler function:

​

Rồi thế là xong phần nội dung chính. Ngắn gọn dễ hiểu, tuy nhiên bài ngắn quá, không vui tí nào. Hãy thử ứng dụng kiến thức này để làm một cái gì đó vui vẻ tí xem sao.

Chúng ta sẽ build một trang web tự động hiển thị các comment mới nhất trên Hacker News, vì nếu như Giáng sinh này, bạn chỉ có một mình và không đi đâu (không như mình, lúc các bạn đọc được bài này thì mình đang trên đường lái xe đi nghỉ lễ rồi 😏), thì có thể dùng nó để xem thiên hạ đang bàn tán gì, mình đặt tên cho nó là Hacker Live cho dễ hình dung.

Tạo một thư mục mới, init Go module rồi tạo file với cấu trúc như sau:

​

Cơ chế hoạt động của Hacker Live được mô tả qua sơ đồ sau:

![](/image/https%3A%2F%2Fnotes.huy.rocks%2Fposts%2Fimg%2Fhacker-live-diagram.png?table=block&id=738e6381-9546-4960-9549-8661bb28a01c&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Chúng ta sẽ có một API endpoint tên là 

/api/feed

 có nhiệm vụ fetch các comment mới nhất trên Hacker News về, dữ liệu comment chúng ta lấy từ RSS feed ([https://hnrss.org/newcomments](https://hnrss.org/newcomments)).

​

Phần UI, để cho tiện thì chúng ta sẽ dùng [htmx](https://htmx.org/docs/), giới thiệu nhanh gọn thì đây là một thư viện cho phép chúng ta sử dụng rất nhiều những tính năng của trình duyệt như AJAX, WebSocket, Form Validation,... mà không cần viết tí JavaScript nào. Cụ thể, ở đây chúng ta chỉ cần dùng 

hx-get

 để fetch nội dung từ 

/api/feed

, và hiện nó lên trang.

​

Trong đoạn HTML trên, 

hx-trigger="load, every 30s"

 nghĩa là chúng ta bắt đầu fetch dữ liệu khi trang web vừa được load lên, sau đó cứ mỗi 30 giây thì fetch lại một lần. Dòng chữ "Loading..." sẽ được thay thế bằng nội dung trả về từ API.

Ở phía API, thay vì trả về JSON thì chúng ta chỉ cần trả về HTML trực tiếp, code Go nhưng tâm hồn PHP:

​

Rồi, giờ thì chỉ việc deploy lên Vercel:

​

Và thế là, tèn ten, có ngay một ứng dụng để ngồi FOMO: [https://hackerlive.vercel.app/](https://hackerlive.vercel.app/)

![](/image/https%3A%2F%2Fnotes.huy.rocks%2Fposts%2Fimg%2Fhacker-live-demo.png?table=block&id=6c029371-bbc0-4662-8803-2f8d55d579b4&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=2000&userId=&cache=v2)

Trong bài có lược bỏ đi một phần code, các bạn có thể tham khảo source code đầy đủ tại [https://github.com/huytd/hacker-live](https://github.com/huytd/hacker-live)