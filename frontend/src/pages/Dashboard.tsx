import { useEffect, useState } from "react";
import axios from "axios";
import AddContent from "../components/Addcontent";


interface Tag {
  _id: string;
  title: string;
}

interface Content {
  _id: string;
  title: string;
  link: string;
  tags: Tag[];
}

function Dashboard() {
  const [content, setContent] = useState<Content[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [editId, setEditId] = useState("");

  const [editTitle, setEditTitle] = useState("");

  const [editLink, setEditLink] = useState("");
  const [editTags, setEditTags] = useState("");
  const [shareLink, setShareLink] = useState("");

  useEffect(() => {
  async function fetchContent() {
      const token = localStorage.getItem("token");

      console.log("Fetching content...");

      const response = await axios.get(
        "http://localhost:3000/api/v1/content",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("API Response:", response.data);
      console.log(
        response.data.content.map((item: Content) => ({
          title: item.title,
          tags: item.tags
        }))
      );
      console.log("Content array:", response.data.content);

      setContent(response.data.content);
    }

    fetchContent();
  }, [refresh]);

  async function handleDelete(contentId: string) {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.delete(
        "http://localhost:3000/api/v1/content",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          data: {
            contentId: contentId
          }
        }
      );

      console.log("Content deleted:", response.data);
      setRefresh(prev => prev +1);

    } catch (error) {
      console.log("Error deleting content:", error);
    }
  }

  function handleEdit(item: Content) {
    setEditId(item._id);
    setEditTitle(item.title);
    setEditLink(item.link);
    setEditTags(item.tags.map(tag => tag.title).join(", "));
    
  }

  async function handleUpdate() {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        "http://localhost:3000/api/v1/brain/update",
        {
          contentId: editId,
          title: editTitle,
          link: editLink,
          tags: editTags.split(",").map(tag => tag.trim())
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Content updated:", response.data);

      setRefresh(prev => prev + 1);

      setEditId("");
      setEditTitle("");
      setEditLink("");

    } catch (error) {
      console.log("Error updating content:", error);
    }
  }

  async function handleShare() {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      "http://localhost:3000/api/v1/brain/share",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    const link = response.data.shareLink;
    setShareLink(`http://localhost:5173/brain/${link}`);

  }
  async function handleUnshare() {
    const token = localStorage.getItem("token");
    await axios.post(
      "http://localhost:3000/api/v1/brain/unshare",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    setShareLink("");

  }

  return (
    <div>
      <h1>Brainly Dashboard</h1>
      <AddContent onContentAdded={() => setRefresh(prev => prev + 1)} />
        {editId && (
          <div>
            <h2>Edit Content</h2>

            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Enter title"
            />

            <input
              type="text"
              value={editLink}
              onChange={(e) => setEditLink(e.target.value)}
              placeholder="Enter link"
            />
            <input
              type="text"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              placeholder="Enter tags separated by commas"
            />
            <button onClick={handleUpdate}>
              Save Changes
            </button>
          </div>
        )}

      {content.map((item) => (
        <div
          key={item._id}
          style={{
            border: "1px solid gray",
            padding: "15px",
            margin: "10px",
            borderRadius: "8px"
          }}
        >
          <h2>{item.title}</h2>

          <a href={item.link} target="_blank" rel="noreferrer">
            {item.link}
          </a>
          <div>
            {item.tags.map((tag) => (
              <span key={tag._id}>
                #{tag.title}{" "}
              </span>
            ))}
          </div>
          <button onClick={() => handleDelete(item._id)}>
              Delete
          </button>
          <button onClick={() => handleEdit(item)}>
            Edit
          </button>
          <button onClick={handleShare}>
            Share Brain
          </button>
          {shareLink && (
            <div>
              <p>Your share link:</p>
              <p>{shareLink}</p>
              <button onClick={() => navigator.clipboard.writeText(shareLink)}>
                Copy Link
              </button>
              <button onClick={handleUnshare}>
                Disable Sharing
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default Dashboard;