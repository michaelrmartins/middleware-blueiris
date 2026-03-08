# Target
Create a middleware with Restful API for Blueiris Software

# Context
Blueris Software has a API, but is very complex to access, i want to create a Soft layer to simplify the access and get the Server data.
i only need send the Server IP address, user and password as body parameter using post method.

# Tasks
- Use Nodejs with Javascript 
- Create endpoint /api/cameras to list all cameras data
- Create others endpoints thath you think important

# Helper
in example Folder i put a working python example for reference
in doc-blueiris folder it put a PDF with all blueiris documentarion for reference, with API explanation starting at PAGE 279

## Blueiris Oficial API Documentation for reference

# JSON INTERFACE 
The JSON (JavaScript Object Notation) interface is used by the client apps as well as the UI3 
browser interface.  
For a description of JSON, see http://www.json.org/.  It's simply a block of text which is 
sent by HTTP-POST to the Blue Iris web server page /json.  Blue Iris will respond with a 
JSON formatted response (Content-Type: application/json). 
Each JSON object sent to Blue Iris must have a cmd value, for example, "cmd":"login".  
Additional values will depend upon the type of command sent. 

# login 
Here's an example command and response conversation for authentication: 

{"cmd":"login"} 

Blue Iris will respond with a "result" value of "fail' and a "session" value.  
{“result":"fail","session":"182c8a04f7d4ab042ff8e4a2"} 
Respond with this session value combined with a userid and password MD5 hash encoded 
as MD5( "userid:session:password" ): 
{"cmd":"login","session":"182c8a04f7d4ab042ff8e4a2","response":"56e72abc7019c6b43a761e9"}  
parameter
value
session
response
the session key that was supplied with the initial login command
a string created via MD5( "userid:session:password" )
uuid
devicename
optional, a unique identifier used to identify a mobile device
optional, a description of the device
devicetype
token
optional, for example, "iOS"
optional, a code used to send push notification

# If a correct response is received from the client, Blue Iris will respond:
parameter and 
value
result
session
success
the session key that was supplied with the initial login command
data
system name
an object with the following elements:
as defined on the Settings page


# camlist 
returns a list of cameras on the system ordered by group.  Cameras not belonging to any 
group are shown beneath the "all cameras" group.  Disabled cameras are placed at the end of 
the list.

parameter  - value
session  - the session key that was supplied with the initial login command