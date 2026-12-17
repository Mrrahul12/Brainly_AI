import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
interface Content {
  _id: string;
  title: string;
  link: string;
  tags: {
    _id: string;
    title: string;
  }[];
}

function SharedBrain() {
    const { shareLink } = useParams();
    const [content, setContent] = useState<Content[]>([]);
    const [username, setUsername] = useState(" ");
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchSharedContent() {
            try {
                const response = await axios.get(
                    `http://localhost:3000/api/v1/brain/${shareLink}`
                );

                setContent(response.data.content);
                setUsername(response.data.username);

                } catch (error) {
                setError("This share link is invalid or has been disabled.");
            }
        }

        if (shareLink) {
            fetchSharedContent();
        }
    }, [shareLink]);
    return (
        <div>
            <h1>Shared Brain</h1>
            <h2>Shared by: {username}</h2>
            {error && (
                <div>
                    <p>{error}</p>
                </div>
            )}
            <div>
                {content.map((item) => (
                    console.log(item.tags),
                    <div key={item._id}>
                    <h2>{item.title}</h2>
                    <a href={item.link} target="_blank">
                        {item.link}
                    </a>
                    <div>
                        {item.tags.map((tag) => (
                            <span key={tag._id}>
                            #{tag.title}{" "}
                            </span>
                        ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default SharedBrain;