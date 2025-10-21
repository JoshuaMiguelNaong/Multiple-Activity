import PhotoItem from "./photoItems";
import { Photo } from "../service";

interface PhotosListProps {
  photos: Photo[];
  onDelete: (id: string, fileName: string) => void;
  onRename: (id: string, newName: string) => void;
}

export default function PhotosList({
  photos,
  onDelete,
  onRename,
}: PhotosListProps) {
  // ✅ Filter out any invalid or incomplete photo records
  const validPhotos = photos.filter(
    (p): p is Photo => !!p && !!p.id && !!p.url
  );

  if (validPhotos.length === 0) {
    return (
      <div className="text-center text-gray-500 mt-10">
        No photos uploaded yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {validPhotos.map((photo) => (
        <PhotoItem
          key={photo.id}
          photo={photo}
          onDelete={onDelete}
          onRename={onRename}
        />
      ))}
    </div>
  );
}
