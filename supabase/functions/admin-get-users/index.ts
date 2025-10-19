import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const sb = createClient(supabaseUrl, supabaseKey);

    // Fetch profiles
    const { data: profilesData, error: profilesError } = await sb
      .from("profiles")
      .select(
        [
          "id",
          "full_name",
          "email",
          "avatar_url",
          "phone",
          "created_at",
          "updated_at",
          "cep",
          "street",
          "number",
          "complement",
          "neighborhood",
          "city",
          "state",
          "user_id",
        ].join(", ")
      );

    if (profilesError) {
      console.error("admin-get-users profiles error", profilesError);
      return new Response(
        JSON.stringify({ success: false, error: String(profilesError) }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log(`admin-get-users: Fetched ${profilesData?.length || 0} profiles`);

    // Fetch roles
    const { data: rolesData, error: rolesError } = await sb
      .from("user_roles")
      .select("user_id, role");

    if (rolesError) {
      console.error("admin-get-users roles error", rolesError);
      // Continue anyway, roles will be null
    } else {
      console.log(`admin-get-users: Fetched ${rolesData?.length || 0} roles`);
    }

    // Merge profile and role data
    const data = (profilesData || []).map(
      (profile: Record<string, unknown>) => {
        const roleRecord = rolesData?.find(
          (r: Record<string, unknown>) => r.user_id === profile.user_id
        );
        return {
          ...profile,
          role: roleRecord?.role || null,
        };
      }
    );

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("admin-get-users exception", e);
    return new Response(JSON.stringify({ success: false, error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
