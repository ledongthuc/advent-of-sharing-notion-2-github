[

iter.json: A Powerful and Efficient Way to Iterate and Manipulate JSON in Go

Have you ever needed to modify unstructured JSON data in Go? Maybe you’ve had to delete password and all blacklisted fields, rename keys from camelCase to snake\_case, or convert all number ids to strings because JavaScript does not like int64? If your solution has been to unmarshal everything into a map\[string\]any using encoding/json and then marshal it back… well, let’s face it, that’s far from efficient! What if you could loop through the JSON data, grab the path of each item, and decide exactly what to do with it on the fly?

![](/image/https%3A%2F%2Folivernguyen.io%2Fimages%2Ffavicon.png?table=block&id=0eb86cee-d294-42e4-839f-94c8cb5e2d86&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&userId=&cache=v2)

https://olivernguyen.io/w/iter.json/

![](/image/https%3A%2F%2Fiolivernguyen.github.io%2Fimages%2Fogx.png?table=block&id=0eb86cee-d294-42e4-839f-94c8cb5e2d86&spaceId=c15e2d47-e034-46ca-8ca6-8717fa9b2844&width=500&userId=&cache=v2)





](https://olivernguyen.io/w/iter.json/)

Have you ever needed to modify unstructured JSON data in Go? Maybe you’ve had to delete password and all blacklisted fields, rename keys from 

camelCase

 to 

snake\_case

, or convert all number ids to strings because JavaScript does not like 

int64

? If your solution has been to unmarshal everything into a 

map\[string\]any

 using 

encoding/json

 and then marshal it back… well, let’s face it, that’s far from efficient!

What if you could loop through the JSON data, grab the path of each item, and decide exactly what to do with it on the fly?

Yes! I have a good news! With the new iterator feature in Go 1.23, there’s a better way to iterate and manipulate JSON. Meet [ezpkg.io/iter.json](https://ezpkg.io/iter.json) — your powerful and efficient companion for working with JSON in Go.

### Hello World!

[ezpkg.io/iter.json](https://ezpkg.io/iter.json) is a Go package that provides a simple and efficient way to iterate over JSON data. It allows you to traverse JSON objects, arrays, and values, and perform various operations on them without fully parsing the data.

At the core, it provides a [Parse()](https://pkg.go.dev/ezpkg.io/iter.json#Parse) function and a [Builder](https://pkg.go.dev/ezpkg.io/iter.json#Builder) type. The 

Parse()

 function returns [an iterator](https://pkg.go.dev/iter#hdr-Iterators) that yields each item in the JSON data, while the 

Builder

 type allows you to build new JSON data dynamically.

Let’s look at some examples of how to use [iter.json](https://ezpkg.io/iter.json) to iterate, build, format, filter, and edit JSON data in Go.

#### 1\. Iterating JSON

Given that we have an [alice.json](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/alice.json) file:

​

First, let’s use 

for range

 [Parse()](https://pkg.go.dev/ezpkg.io/iter.json#Parse) to iterate over the JSON file, then print the path, key, token, and level of each item. See [examples/01.iter](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/01.iter/main.go).

​

The code will output:

​

#### 2\. Building JSON

Use 

Builder

 to build a JSON data. It accepts optional arguments for indentation. See [examples/02.builder](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/02.builder/main.go).

Create a new 

Builder

 with 

NewBuilder(prefix, indent string)

.

Builder.AddRaw(key RawToken, token RawToken)

 adds a raw token to the JSON data.

Builder.Add(key any, token any)

 adds a key-value pair to the JSON data.

Builder.Bytes()

 returns the JSON data as a byte slice.

It accepts various types, including 

string

, 

int

, 

struct

, 

\[\]byte

, etc.

​

Which will output the JSON with indentation:

​

#### 3\. Formatting JSON

You can reconstruct or format a JSON data by sending its key and values to a 

Builder

. See [examples/03.reformat](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/03.reformat/main.go).

​

The first example minifies the JSON while the second example formats it with prefix “👉” on each line.

​

#### 4\. Adding line numbers

In this example, we add line numbers to the JSON output, by adding a 

b.WriteNewline()

 before the 

fmt.Fprintf()

 call. See [examples/04.line\_number](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/04.line_number/main.go).

​

This will output:

​

#### 5\. Adding comments

By putting a 

fmt.Fprintf(comment)

 between 

b.WriteComma()

 and 

b.WriteNewline()

, you can add a comment to the end of each line. See [examples/05.comment](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/05.comment/main.go).

​

This will output:

​

#### 6\. Filtering JSON and extracting values

There are 

item.GetPathString()

 and 

item.GetRawPath()

 to get the path of the current item. You can use them to filter the JSON data. See [examples/06.filter\_print](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/06.filter_print/main.go).

Example with 

item.GetPathString()

 and 

regexp

:

​

Example with 

item.GetRawPath()

 and 

path.Match()

:

​

Both examples will output:

​

#### 7\. Filtering JSON and returning a new JSON

By combining the 

Builder

 with the option 

SetSkipEmptyStructures(false)

 and the filtering logic, you can filter the JSON data and return a new JSON. See [examples/07.filter\_json](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/07.filter_json/main.go)

​

This example will return a new JSON with only the filtered fields:

​

#### 8\. Editing values

This is an example for editing values in a JSON data. Assume that we are using number ids for our API. The ids are too big and JavaScript can’t handle them. We need to convert them to strings. See [examples/08.number\_id](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/08.number_id/main.go) and [order.json](https://github.com/ezpkg/ezpkg/blob/main/iter.json/examples/order.json).

Iterate over the JSON data, find all 

\_id

 fields and convert the number ids to strings:

​

This will add quotes to the number ids:

​

### How it parses the JSON data

Thanks to powerful of iterators in Go 1.23, [ezpkg.io/iter.json](https://ezpkg.io/iter.json) is able to process JSON data with minimal lines of code and low overhead.

The core parser logic is contained in 2 files: [scanner.go](https://github.com/ezpkg/ezpkg/blob/main/iter.json/scanner.go) and [parser.go](https://github.com/ezpkg/ezpkg/blob/main/iter.json/parser.go). Here’s a brief overview of how it works:

[NextToken()](https://pkg.go.dev/ezpkg.io/iter.json#NextToken) pulls the next [RawToken](https://pkg.go.dev/ezpkg.io/iter.json#RawToken) from the input.

[Parse()](https://pkg.go.dev/ezpkg.io/iter.json#Parse) is a state machine with a stack. It pulls the next token from the input then processes it based on the current state.

[RawToken()](https://pkg.go.dev/ezpkg.io/iter.json#RawToken) is a tagged union with a [TokenType](https://pkg.go.dev/ezpkg.io/iter.json#TokenType) and optional raw 

\[\]byte

.

​

#### NextToken() pulls the next token from the input

Here’s the core logic of the [NextToken()](https://pkg.go.dev/ezpkg.io/iter.json#NextToken) function ([scanner.go](https://github.com/ezpkg/ezpkg/blob/main/iter.json/scanner.go)):

​

#### Scan() all tokens in a single loop

The [Scan()](https://pkg.go.dev/ezpkg.io/iter.json#Scan) function is essentially a single loop to pull the next token from the input each time.

​

#### Parse() is a state machine with a stack

Here’s the core logic of the parser ([parse.go](https://github.com/ezpkg/ezpkg/blob/main/iter.json/parser.go)).

It uses a stack to keep track of the current state (path, level) of the JSON data.

It pulls the next token from the input and processes it based on the current state:

If it’s 

\[

 or 

{

, it pushes the current state to the stack.

If it’s 

\]

 or 

}

, it pops the state from the stack.

Otherwise, it parses “value” or “key: value” depending on the current state.

Here’s how it initializes the stack:

​

With the implementation of [PathItem](https://pkg.go.dev/ezpkg.io/iter.json#PathItem):

​

And the 

push()

, 

pop()

, 

advance()

 helper functions:

​

The core state machine code is as follows. Honestly, using 

goto

 in this case is quite fun:

​

### How it builds the JSON data dynamically