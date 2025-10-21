import FoodsItem from "./foodsItem";
import { Food } from "../service/foods-service";

interface FoodsListProps {
  foods: Food[];
  currentUserId: string;
  refreshFoods: () => void;
}

export default function FoodsList({
  foods,
  currentUserId,
  refreshFoods,
}: FoodsListProps) {
  if (!foods.length) {
    return (
      <p className="text-gray-500 text-center mt-10">No foods uploaded yet.</p>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {foods.map((food) => (
        <FoodsItem
          key={food.id}
          food={food}
          currentUserId={currentUserId}
          refreshFoods={refreshFoods}
        />
      ))}
    </div>
  );
}
