import {useState} from 'react'

const Register = () => {
    const[formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((currentFormData) => ({ ...currentFormData, [name]: value }))
}
const handleSubmit = (event) => {
    event.preventDefault()
}
  return (
    <div>
        <h1>Register form</h1>
        <form action="" onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange}/>
         <br/>
        <label htmlFor="email">Email</label>
        <input type="email" name="email" id="email" value={formData.email} onChange={handleChange}/>
        <br/>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" id="password" value={formData.password} onChange={handleChange}/>
        <br/>
        <button type="submit">Register</button>
        </form>
    </div>
  )
}
export default Register