import { createContext, useContext, useEffect, useState } from "react";
import supabase from "../supabase-client";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch profile from Supabase
  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error && error.code === "PGRST116") {
        // No profile exists → create one
        const { data: newProfile } = await supabase
          .from("profiles")
          .insert({ id: userId })
          .select()
          .single();
        setProfile(newProfile);
      } else if (!error) {
        setProfile(data);
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    }
    setLoading(false);
  };

  // Update profile fields (e.g., full_name, profile_image_url)
  const updateProfile = async (updates) => {
    if (!profile) return null;
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(data);
      return data;
    } catch (err) {
      console.error("Failed to update profile:", err);
      return null;
    }
  };

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) fetchProfile(session.user.id);

      // Listen for auth changes
      const { data: listener } = supabase.auth.onAuthStateChange(
        (_event, session) => {
          if (session) fetchProfile(session.user.id);
          else setProfile(null);
        }
      );

      return () => listener.subscription.unsubscribe();
    };
    init();
  }, []);

  return (
    <ProfileContext.Provider
      value={{ profile, setProfile, loading, updateProfile }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
