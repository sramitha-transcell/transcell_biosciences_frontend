import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { getMesenCollection } from "@/redux/Action/action";
import MesenForm from "./MesenForm";
import { Loader2 } from "lucide-react";

export default function MesenEdit() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, detailsLoading } = useSelector((state: RootState) => state.mesen);

  useEffect(() => {
    if (id) dispatch(getMesenCollection(id));
  }, [dispatch, id]);

  if (detailsLoading || !selected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <MesenForm id={id ?? undefined} initialData={selected} isEdit />;
}
