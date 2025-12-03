[

Insights Into Browser Behavior During URL Changes From A Bug | Notion

Introduction

![](/image/https%3A%2F%2Fwww.notion.so%2Ffront-static%2Flogo-ios.png?table=block&id=9db97708-df75-4af9-9ccb-bb69ebf088a4&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://nhducit.notion.site/Insights-Into-Browser-Behavior-During-URL-Changes-From-A-Bug-155adcd74d9980f38ce9ee90aa8afede#155adcd74d9980e1b13fe39aa67acbbe

![](/image/https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2F3f3d2bbc-c9cf-4c94-8f72-3e6b75f8e0cc%2F5f4fab5c-c58f-44f5-82a5-ec24e81eb47a%2FSocialMediaPreviewImage.png%3Ftable%3Dblock%26id%3D155adcd7-4d99-80f3-8ce9-ee90aa8afede%26spaceId%3D3f3d2bbc-c9cf-4c94-8f72-3e6b75f8e0cc%26width%3D2000%26userId%3D%26cache%3Dv2?table=block&id=9db97708-df75-4af9-9ccb-bb69ebf088a4&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=500&userId=&cache=v2)





](https://nhducit.notion.site/Insights-Into-Browser-Behavior-During-URL-Changes-From-A-Bug-155adcd74d9980f38ce9ee90aa8afede#155adcd74d9980e1b13fe39aa67acbbe)

Problem
-------

Context
-------

Our application was written in [Angular](https://angular.dev/) and [ngRx](https://ngrx.io/), but the demo application will use React and simplified logic to make it easier to understand.

Users add products to the shopping cart and select items for checkout, which creates an order. Before completing the checkout, users may need to solve an MFA challenge to prevent fraud.

\> Loading Mermaid code...

​

Here is the simplied logic that is implemented with rxjs

​

Investigation
-------------

I placed the debugger before navigating to the MFA web app in two flows.

Here is the result

“navigating to /mfa with type cash\_redemption” is logged in the console

Chrome DevTools pause the application at the debugger within the cashback redemption logic.

“navigating to /mfa with type shopping\_cart” is NOT logged in the console

Chrome DevTools doesn’t pause the application at the debugger within the shopping cart logic.

Interesting bug
---------------

This is intereting: the devtool didn’t pause at the Shopping Cart debugger e.g. the

window.location.href = "/mfa?type=shopping\_cart";

is not executed but the opened URL was

/mfa?type=shopping\_cart

instead of

/mfa?type=cash\_redemption

.

I thought that after the

window.location.href = /mfa?type=cash\_redemption

line, the FE application destroyed and current browser tab load the new URL application.

![](/image/https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2Fc15e2d47-e034-46ca-8ca6-8717fa9b2844%2F3e8ac52f-5dc9-47f7-8807-27016352ad2c%2FCleanShot_2024-12-07_at_16.57.28.png?table=block&id=75c7c8cb-a243-47bb-a9c8-cf61c40ddbf9&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=1280&userId=&cache=v2)

But this was not the case; let’s confirm the assumptions:

Let’s check if commenting out

window.location.href = "/mfa?type=cash\_redemption";

will the

window.location.href = "/mfa?type=shopping\_cart";

being executed.

Yes it will.

\> Loading JavaScript code...

​

That’s mean this assumption is incorrect and the FE application is not immediately destroyed after the current tab URL is changed e.g.

window.location.href= "new\_url"

> I thought that after the
> 
> window.location.href = /mfa?type=cash\_redemption
> 
> line, the FE application destroyed

![](/image/https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2Fc15e2d47-e034-46ca-8ca6-8717fa9b2844%2F6eb2bddd-e9c9-402a-982d-78b5e5b989dd%2FCleanShot_2024-12-07_at_16.58.46.png?table=block&id=c3c5ec5c-ff3b-4698-845e-8c9e5b4ffea2&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=1280&userId=&cache=v2)

I created a PoC web app to confirm this. [You can try it here](https://stackblitz.com/edit/sb1-v28dgzyb?file=src%2FApp.tsx). After clicking on the “Open slow web site” buttion, the counter continues running that’s mean the web application is not destroyed until the new URL returns the response.

source code

Loading...

Conclusion
----------

The solution for the original bug is quite simple. You can try to fix it by cloning this repo [![](/images/external_integrations/github-icon.png)aos-chrome-devtool![](https://avatars.githubusercontent.com/u/4246176?v=4)](https://github.com/nhducit/aos-chrome-devtool)​

The FE application is not immediately destroyed after the current tab URL is changed e.g.

window.location.href= "new\_url"

but the devtool was detached from the current application which is why any debugger after the

window.location.href= "new\_url"

will not pause application.

This is more concise example of the issue

\> Loading JavaScript code...

​

Resources
---------

Demo application: [https://aos-chrome-devtool.vercel.app/](https://aos-chrome-devtool.vercel.app/)

GitHub repo: [![](/images/external_integrations/github-icon.png)aos-chrome-devtool![](https://avatars.githubusercontent.com/u/4246176?v=4)](https://github.com/nhducit/aos-chrome-devtool)​