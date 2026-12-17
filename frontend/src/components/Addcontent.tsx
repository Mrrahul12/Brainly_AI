import { useState } from "react";
import axios from "axios";
interface AddContentProps {
    onContentAdded: () => void;
}

function AddContent({ onContentAdded }: AddContentProps) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [tags, setTags] = useState("");

  
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
        const token = localStorage.getItem("token");

        const response = await axios.post(
        "http://localhost:3000/api/v1/content",
        {
            title: title,
            link: link,
            tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0)
        },
        {
            headers: {
            Authorization: `Bearer ${token}`
            }
        }
        );

        console.log("Content added:", response.data);
        onContentAdded();

        setTitle("");
        setLink("");
        setTags("");

    } catch (error) {
        console.log("Error adding content:", error);
    }
    }

  return (
    <div>
      <h2>Add New Content</h2>

        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Enter title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />

            <input
                type="text"
                placeholder="Enter link"
                value={link}
                onChange={(e) => setLink(e.target.value)}
            />

            <input
                type="text"
                placeholder="Enter tags (comma separated)"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
            />

            <button type="submit">Add Content</button>
        </form>
    </div>
  );
}

export default AddContent;