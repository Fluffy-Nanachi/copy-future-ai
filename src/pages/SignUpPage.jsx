import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import supabase from "../supabase-client";
import Logo from "../assets/logo.png";
import Swal from "sweetalert2";

function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const redirectUrl =
    process.env.NODE_ENV === "production"
      ? "https://hanime-ecommerce.vercel.app"
      : "http://localhost:5173";

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const userRole = data.session.user.user_metadata?.role;
        if (userRole === "admin") navigate("/admin");
        else navigate("/");
      }
    };
    checkSession();
  }, [navigate]);

  const handleSignUp = async (e) => {
    e.preventDefault();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    if (signUpError)
      return Swal.fire({
        icon: "error",
        title: "Sign Up Failed",
        text: signUpError.message,
      });

    const { error: profileError } = await supabase
      .from("profiles")
      .insert([{ id: data.user.id, full_name: username }]);
    if (profileError)
      return Swal.fire({
        icon: "error",
        title: "Profile Error",
        text: profileError.message,
      });

    Swal.fire({
      icon: "success",
      title: "Account Created!",
      text: "Please login to continue.",
      timer: 1500,
      showConfirmButton: false,
    });
    setTimeout(() => navigate("/Login"), 1500);
  };

  const handleGoogleSignUp = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl },
    });
    if (error)
      Swal.fire({
        icon: "error",
        title: "Google Sign Up Failed",
        text: error.message,
      });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-base-200 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl flex flex-col lg:flex-row bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="hidden lg:flex w-1/2 flex-col items-center justify-center bg-pink-200 relative">
          <img src={Logo} alt="logo" className="h-80 w-auto" />
          <p className="font-bold text-white text-7xl font-horizon-like absolute mt-80">
            HANIME
          </p>
        </div>

        <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center">
          <h1 className="text-3xl font-bold text-pink-500 mb-6 text-center font-horizon-like">
            Sign Up
          </h1>

          <form onSubmit={handleSignUp} className="flex flex-col space-y-4">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="border-2 border-pink-300 text-black rounded-lg p-3 focus:outline-none focus:border-pink-500"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-2 border-pink-300 text-black rounded-lg p-3 focus:outline-none focus:border-pink-500"
              required
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-2 border-pink-300 text-black rounded-lg p-3 w-full focus:outline-none focus:border-pink-500"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-pink-500 font-medium"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <button
              type="submit"
              className="bg-pink-500 text-white font-semibold py-3 rounded-lg hover:bg-pink-600 transition-colors"
            >
              SIGN UP
            </button>
          </form>

          <button
            onClick={handleGoogleSignUp}
            className="mt-4 w-full flex justify-center items-center border-2 border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-white font-semibold py-3 rounded-lg transition-colors"
          >
            SIGN UP WITH GOOGLE
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <Link
              to="/Login"
              className="text-pink-500 font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
