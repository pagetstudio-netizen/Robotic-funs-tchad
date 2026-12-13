import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Edit, Trash2, Phone, Loader2, Eye, EyeOff, ExternalLink } from "lucide-react";
import type { PaymentNumber } from "@shared/schema";
import { normalizeTchadOperator, PLATFORM_COUNTRY } from "@shared/country-policy";
import EmptyState from "@/components/empty-state";

interface Country {
  id: number;
  code: string;
  name: string;
  currency: string;
  phonePrefix: string;
  operators: string;
  isActive: boolean;
}

interface AdminPaymentNumberStatistics {
  paymentNumbers: {
    paymentNumberId: number;
    totalAmount: number;
    todayAmount: number;
  }[];
  bankers: {
    bankerId: number;
    fullName: string;
    phone: string;
    country: string;
    totalWithdrawals: number;
    todayWithdrawals: number;
  }[];
}

const formatFcfa = (amount: number) => `${Math.round(amount).toLocaleString("fr-FR")} FCFA`;

const COUNTRY_FLAGS: Record<string, string> = {
  TD: "🇹🇩",
};

const emptyForm = { ownerName: "", phone: "", paymentLink: "", paymentType: "phone" as "phone" | "link", operatorName: "", country: PLATFORM_COUNTRY.code, logoUrl: "", isActive: true };

export default function AdminPaymentNumbers() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<PaymentNumber | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: numbers = [], isLoading } = useQuery<PaymentNumber[]>({
    queryKey: ["/api/admin/payment-numbers"],
  });

  const { data: statistics, isLoading: statisticsLoading } = useQuery<AdminPaymentNumberStatistics>({
    queryKey: ["/api/admin/payment-numbers/statistics"],
    refetchInterval: 60_000,
  });

  const { data: countries = [] } = useQuery<Country[]>({
    queryKey: ["/api/countries"],
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const operatorName = normalizeTchadOperator(form.operatorName);
      if (!operatorName) throw new Error("Choisissez Airtel Money ou Moov Money Tchad.");
      const payload = {
        ...form,
        country: PLATFORM_COUNTRY.code,
        operatorName,
        phone: form.paymentType === "phone" ? form.phone : "",
        paymentLink: form.paymentType === "link" ? form.paymentLink.trim() : "",
      };
      if (editTarget) {
        const res = await apiRequest("PUT", `/api/admin/payment-numbers/${editTarget.id}`, payload);
        if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Erreur"); }
        return res.json();
      } else {
        const res = await apiRequest("POST", "/api/admin/payment-numbers", payload);
        if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Erreur"); }
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-numbers"] });
      toast({ title: editTarget ? "Numéro mis à jour" : "Numéro ajouté" });
      closeForm();
    },
    onError: (e: any) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/payment-numbers/${id}`, {});
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Erreur"); }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-numbers"] });
      toast({ title: "Numéro supprimé" });
    },
    onError: (e: any) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/api/admin/payment-numbers/${id}`, { isActive });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || "Erreur"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-numbers"] });
    },
    onError: (e: any) => toast({ title: "Erreur", description: e.message, variant: "destructive" }),
  });

  const openAdd = () => {
    setEditTarget(null);
    setForm({ ...emptyForm, operatorName: PLATFORM_COUNTRY.operators[0] });
    setShowForm(true);
  };

  const openEdit = (num: PaymentNumber) => {
    if (!num.country || num.country.toUpperCase() !== PLATFORM_COUNTRY.code) return;
    setEditTarget(num);
    setForm({
      ownerName: num.ownerName,
      phone: num.phone || "",
      paymentLink: num.paymentLink || "",
      paymentType: num.paymentLink ? "link" : "phone",
      operatorName: normalizeTchadOperator(num.operatorName) || PLATFORM_COUNTRY.operators[0],
      country: PLATFORM_COUNTRY.code,
      logoUrl: num.logoUrl || "",
      isActive: num.isActive,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditTarget(null);
    setForm(emptyForm);
  };

  const operatorOptions = [...PLATFORM_COUNTRY.operators];

  const grouped = numbers.reduce((acc, n) => {
    if (!acc[n.country]) acc[n.country] = [];
    acc[n.country].push(n);
    return acc;
  }, {} as Record<string, PaymentNumber[]>);
  const paymentStatistics = new Map(
    (statistics?.paymentNumbers ?? []).map((item) => [item.paymentNumberId, item]),
  );

  const getCountryName = (code: string) => {
    const found = countries.find(c => c.code === code);
    return found ? found.name : code;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{numbers.length} numéro(s) configuré(s)</p>
        </div>
        <Button onClick={openAdd} data-testid="button-add-payment-number">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un numéro
        </Button>
      </div>

      {isLoading ? (
        Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)
      ) : numbers.length === 0 ? (
        <EmptyState className="py-12">
          <p>Aucun numéro configuré</p>
          <p className="text-xs mt-1">Ajoutez des numéros pour que les utilisateurs puissent déposer</p>
        </EmptyState>
      ) : (
        Object.entries(grouped).map(([country, nums]) => (
          <div key={country}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{COUNTRY_FLAGS[country] || "🌍"}</span>
              <h3 className="font-semibold text-foreground">{getCountryName(country)}</h3>
              <Badge variant="secondary">{nums.length}</Badge>
            </div>
            <div className="space-y-2 ml-2">
              {nums.map((num) => (
                <Card key={num.id} className={num.isActive ? "" : "opacity-60"}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      {num.logoUrl ? (
                        <img src={num.logoUrl} alt={num.operatorName} className="w-12 h-12 rounded-xl object-contain border border-border" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                          <Phone className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-foreground">{num.operatorName}</p>
                          <Badge variant={num.isActive ? "default" : "secondary"} className="text-xs">
                            {num.isActive ? "Actif" : "Inactif"}
                          </Badge>
                        </div>
                        {num.paymentLink ? (
                          <a href={num.paymentLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                            <ExternalLink className="w-3.5 h-3.5" /> Lien de paiement
                          </a>
                        ) : (
                          <p className="font-mono text-primary font-bold">{num.phone}</p>
                        )}
                        <p className="text-sm text-muted-foreground">{num.ownerName}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost"
                          onClick={() => toggleActiveMutation.mutate({ id: num.id, isActive: !num.isActive })}
                          disabled={toggleActiveMutation.isPending}
                          data-testid={`button-toggle-active-${num.id}`}>
                          {num.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => openEdit(num)} data-testid={`button-edit-${num.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive"
                          onClick={() => { if (confirm("Supprimer ce numéro ?")) deleteMutation.mutate(num.id); }}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${num.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3">
                      <div className="rounded-md bg-muted/40 px-3 py-2">
                        <p className="text-xs text-muted-foreground">Dépôts validés aujourd’hui</p>
                        {statisticsLoading ? <Skeleton className="mt-2 h-4 w-24" /> : (
                          <p className="mt-1 text-sm font-semibold text-foreground">
                            {formatFcfa(paymentStatistics.get(num.id)?.todayAmount ?? 0)}
                          </p>
                        )}
                      </div>
                      <div className="rounded-md bg-muted/40 px-3 py-2">
                        <p className="text-xs text-muted-foreground">Total dépôts validés</p>
                        {statisticsLoading ? <Skeleton className="mt-2 h-4 w-24" /> : (
                          <p className="mt-1 text-sm font-semibold text-foreground">
                            {formatFcfa(paymentStatistics.get(num.id)?.totalAmount ?? 0)}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      <Card>
        <CardContent className="p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground">Retraits validés par bankier</h3>
              <p className="text-sm text-muted-foreground">
                Totaux cumulés et montants validés aujourd’hui
              </p>
            </div>
            {statistics?.bankers && (
              <Badge variant="secondary">{statistics.bankers.length} bankier(s)</Badge>
            )}
          </div>
          {statisticsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : statistics?.bankers.length ? (
            <div className="space-y-3">
              {statistics.bankers.map((banker) => (
                <div key={banker.bankerId} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{banker.fullName}</p>
                      <p className="text-sm text-muted-foreground">{banker.phone}</p>
                      <p className="text-sm text-muted-foreground">
                        {COUNTRY_FLAGS[banker.country] || "🌍"} {getCountryName(banker.country)} ({banker.country})
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-md bg-muted/40 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Total des retraits validés</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatFcfa(banker.totalWithdrawals)}
                      </p>
                    </div>
                    <div className="rounded-md bg-muted/40 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Retraits validés aujourd’hui</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatFcfa(banker.todayWithdrawals)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Aucun bankier n’est enregistré.
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={closeForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Modifier le numéro" : "Ajouter un numéro de paiement"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Pays</label>
              <div className="mt-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground">
                {COUNTRY_FLAGS[PLATFORM_COUNTRY.code]} {PLATFORM_COUNTRY.name} ({PLATFORM_COUNTRY.code})
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Opérateur</label>
              <select
                value={form.operatorName}
                onChange={(event) => setForm((current) => ({ ...current, operatorName: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                data-testid="select-operator"
              >
                {operatorOptions.map((operator) => <option key={operator} value={operator}>{operator}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Mode de paiement</label>
              <select
                value={form.paymentType}
                onChange={(e) => setForm(f => ({ ...f, paymentType: e.target.value as "phone" | "link" }))}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background text-foreground mt-1"
                data-testid="select-payment-type"
              >
                <option value="phone">Numéro Mobile Money</option>
                <option value="link">Lien de paiement</option>
              </select>
            </div>
            <div>
              {form.paymentType === "phone" ? (
              <label className="text-sm font-medium">Numéro de téléphone</label>
              ) : (
                <label className="text-sm font-medium">Lien de paiement</label>
              )}
              {form.paymentType === "phone" ? (
                <Input value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="Ex: +23599000000" className="mt-1" data-testid="input-phone" />
              ) : (
                <Input value={form.paymentLink} onChange={(e) => setForm(f => ({ ...f, paymentLink: e.target.value }))}
                  placeholder="https://..." type="url" className="mt-1" data-testid="input-payment-link" />
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Nom du propriétaire</label>
              <Input value={form.ownerName} onChange={(e) => setForm(f => ({ ...f, ownerName: e.target.value }))}
                placeholder="Ex: Jean Dupont" className="mt-1" data-testid="input-owner-name" />
            </div>
            <div>
              <label className="text-sm font-medium">URL du logo <span className="text-muted-foreground font-normal">(optionnel)</span></label>
              <Input value={form.logoUrl} onChange={(e) => setForm(f => ({ ...f, logoUrl: e.target.value }))}
                placeholder="https://..." className="mt-1" data-testid="input-logo-url" />
              {form.logoUrl && (
                <img src={form.logoUrl} alt="logo" className="mt-2 h-10 object-contain rounded-lg border border-border" onError={(e) => (e.currentTarget.style.display = "none")} />
              )}
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm(f => ({ ...f, isActive: e.target.checked }))} />
              <label htmlFor="isActive" className="text-sm font-medium">Actif (visible aux utilisateurs)</label>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={closeForm}>Annuler</Button>
              <Button
                className="flex-1"
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending || !form.ownerName || !form.operatorName || (form.paymentType === "phone" ? !form.phone : !form.paymentLink)}
                data-testid="button-save-payment-number"
              >
                {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (editTarget ? "Modifier" : "Ajouter")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
