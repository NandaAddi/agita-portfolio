import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export const POST = async (req: NextRequest) => {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const path = formData.get("path") as string; // e.g., "public/images/projects/slug.webp"
    const message = formData.get("message") as string || "Upload asset from Admin Dashboard";

    if (!file || !path) {
      return NextResponse.json({ message: "File and path are required" }, { status: 400 });
    }

    const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
    const GITHUB_OWNER = process.env.GITHUB_OWNER;
    const GITHUB_REPO = process.env.GITHUB_REPO;
    const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";

    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
      return NextResponse.json({ message: "GitHub configuration missing in .env" }, { status: 500 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const content = Buffer.from(arrayBuffer).toString("base64");

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`;

    // 1. Check if file exists to get SHA (for updates)
    let sha: string | undefined;
    try {
      const { data } = await axios.get(url, {
        headers: { Authorization: `token ${GITHUB_TOKEN}` },
        params: { ref: GITHUB_BRANCH }
      });
      sha = data.sha;
    } catch (e) {
      // File doesn't exist yet, fine for new uploads
    }

    // 2. Create or Update file
    const response = await axios.put(url, {
      message,
      content,
      branch: GITHUB_BRANCH,
      sha
    }, {
      headers: { 
        Authorization: `token ${GITHUB_TOKEN}`,
        Accept: 'application/vnd.github.v3+json'
      }
    });

    return NextResponse.json({ 
       message: "File successfully synced with GitHub", 
       url: response.data.content.html_url 
    });

  } catch (error: any) {
    console.error("GitHub Upload Error:", error.response?.data || error.message);
    return NextResponse.json({ 
       message: "Failed to upload to GitHub", 
       error: error.response?.data || error.message 
    }, { status: 500 });
  }
};
