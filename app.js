async function fileToBase64(file){

 return new Promise((resolve,reject)=>{

   const reader = new FileReader()

   reader.readAsDataURL(file)

   reader.onload = () => resolve({
      name:file.name,
      data:reader.result
   })

   reader.onerror = error => reject(error)

 })

}



async function createProfile(){

const name = document.getElementById("name").value
const age = document.getElementById("age").value
const blood = document.getElementById("blood").value
const address = document.getElementById("address").value
const contact = document.getElementById("contact").value
const pass = document.getElementById("pass").value


const rcFile = document.getElementById("rc").files[0]
const insuranceFile = document.getElementById("insurance").files[0]
const licenseFile = document.getElementById("license").files[0]


const rc = rcFile ? await fileToBase64(rcFile) : null
const insurance = insuranceFile ? await fileToBase64(insuranceFile) : null
const license = licenseFile ? await fileToBase64(licenseFile) : null


const privateDocs = JSON.stringify({
 rc,
 insurance,
 license
})


const encrypted = CryptoJS.AES.encrypt(privateDocs, pass).toString()


const payload = {

public:{
name,
age,
blood,
address,
contact
},

private: encrypted

}


const res = await fetch("https://api.github.com/gists",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

description:"rider emergency data",

public:true,

files:{
"data.json":{
content:JSON.stringify(payload)
}
}

})

})


const data = await res.json()

const gistID = data.id


const url = window.location.origin + "/index.html#id=" + gistID


document.getElementById("qrcode").innerHTML = ""


new QRCode(document.getElementById("qrcode"), {
 text: url,
 width:200,
 height:200
})


alert("QR Generated. Print and attach to keychain!")

}



async function loadProfile(){

const params = new URLSearchParams(window.location.hash.substring(1))

const id = params.get("id")

if(!id) return


const res = await fetch(`https://api.github.com/gists/${id}`)

const gist = await res.json()

const content = JSON.parse(gist.files["data.json"].content)


document.getElementById("public").innerHTML = `

<b>Name:</b> ${content.public.name}<br>
<b>Age:</b> ${content.public.age}<br>
<b>Blood Group:</b> ${content.public.blood}<br>
<b>Address:</b> ${content.public.address}<br>
<b>Emergency Contact:</b> ${content.public.contact}

`


document.getElementById("callBtn").href = "tel:" + content.public.contact


window.privateData = content.private

}



function unlock(){

const pass = document.getElementById("password").value

const bytes = CryptoJS.AES.decrypt(window.privateData, pass)

const decrypted = bytes.toString(CryptoJS.enc.Utf8)


if(!decrypted){

alert("Wrong password")

return

}


const docs = JSON.parse(decrypted)

let html = ""


if(docs.rc){

html += `
<h4>RC Book</h4>
<a href="${docs.rc.data}" download="${docs.rc.name}">
Download RC Book
</a><br><br>
`

}


if(docs.insurance){

html += `
<h4>Insurance</h4>
<a href="${docs.insurance.data}" download="${docs.insurance.name}">
Download Insurance
</a><br><br>
`

}


if(docs.license){

html += `
<h4>Driving License</h4>
<a href="${docs.license.data}" download="${docs.license.name}">
Download License
</a><br><br>
`

}


document.getElementById("private").innerHTML = html

}


loadProfile()