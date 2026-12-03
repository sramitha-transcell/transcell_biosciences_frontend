import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";

export default function MesenComingSoon() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-wrap">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          onClick={() => navigate("/transvidhan")}
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
            TransVidhan – Cell
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Specialized Mesenchymal Cell Workflow
          </p>
        </div>
      </div>

      <Card className="max-w-2xl mx-auto border-dashed border-primary/30 bg-muted/10">
        <CardHeader className="flex flex-col items-center text-center space-y-3">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          </div>
          <CardTitle className="text-base sm:text-lg">
            Module Coming Soon
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-center">
          <p className="text-xs sm:text-sm text-muted-foreground">
            The dedicated workflow for Mesenchymal (Cell) TransVidhan cases is under
            active development. You&apos;ll be able to manage enrollment, processing, and
            follow-up for Cell cases from this module soon.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => navigate("/transvidhan")}
          >
            Back to TransVidhan
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

