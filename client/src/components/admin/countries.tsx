import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Smartphone } from "lucide-react";
import type { Country } from "@shared/schema";
import { PLATFORM_COUNTRY } from "@shared/country-policy";

export default function AdminCountries() {
  const { data: countries = [], isLoading } = useQuery<Country[]>({
    queryKey: ["/api/admin/countries"],
  });
  const country = countries.find((item) => item.code.toUpperCase() === PLATFORM_COUNTRY.code);

  return (
    <section className="space-y-4" aria-labelledby="supported-country-heading">
      <div className="flex items-center gap-2">
        <Globe className="h-5 w-5" aria-hidden="true" />
        <h2 id="supported-country-heading" className="text-lg font-semibold">
          Pays disponible
        </h2>
        <Badge variant="secondary">1 pays</Badge>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground" role="status">Chargement…</p>
      ) : country ? (
        <Card data-testid="card-country-td">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold">{PLATFORM_COUNTRY.name}</span>
                <Badge variant="outline">{PLATFORM_COUNTRY.code}</Badge>
                <Badge variant="secondary">{PLATFORM_COUNTRY.currency}</Badge>
                <Badge className="bg-green-600">Actif</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Indicatif : +{PLATFORM_COUNTRY.phonePrefix}
              </p>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Opérateurs disponibles">
              {PLATFORM_COUNTRY.operators.map((operator) => (
                <Badge key={operator} variant="outline" className="gap-1.5 py-1">
                  <Smartphone className="h-3 w-3" aria-hidden="true" />
                  {operator}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <p className="text-sm text-destructive" role="alert">
          Le Tchad n’est pas configuré. Le serveur le rétablira au prochain démarrage.
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        La plateforme accepte uniquement les nouvelles inscriptions et opérations au Tchad.
        Les anciens enregistrements des autres pays sont conservés pour l’historique.
      </p>
    </section>
  );
}
