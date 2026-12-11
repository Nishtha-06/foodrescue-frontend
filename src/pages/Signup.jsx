//// Purpose: Provides the FoodRescue user registration page and connects it to the signup API.

import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

export default function Signup() {
  const navigate = useNavigate();

  const [formData,setFormData] = useState({
    name:"",
    email:"",
    password:"",
    phone:"",
    location:""
  });
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [success,setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,// Spread operator is used to copy the existing properties of the formData object into a new object.
      [e.target.name]: e.target.value,
    })
  };

  const handleSubmit = async(e) =>{ // async function be
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try{
      const response = await fetch("http://localhost:5000/api/auth/signup",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
        },
        body:JSON.stringify(formData),
      }
    );
    const data = await response.json();

    if(!response.ok){
      throw new Error(data.message || "Signup failed");
    }

    setSuccess("Signup successful! Redirecting to login...");

    setFormData({
      name:"",
      email:"",
      password:"",
      phone:"",
      location:"",
    });

    setTimeout(()=>{ // after successful signup after 1.5 seconds the user will be redirected to the login page.
      navigate("/login/user");
    },1500);
  }
  catch(error){
    setError(error.message || "An error occurred during signup");
    }
    finally{
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8ff] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-gray-100 p-8"> 
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#131b2e]">
            Create your account
          </h1>

          <p className="text-gray-500 mt-2">
            Join FoodRescue and help rescue surplus food.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-600">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>

            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Anand"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
              minLength={6}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login/user")}
            className="font-semibold text-green-600 hover:text-green-700"
          >
            Login
          </button>
        </div>

        <div className="text-center mt-3 text-sm text-gray-600">
          Want to list surplus food?{" "}
          <button
            type="button"
            onClick={() => navigate("/provider/signup")}
            className="font-semibold text-green-600 hover:text-green-700"
          >
            Register as Provider
          </button>
        </div>
      </div>
    </div>
      
  )
} 