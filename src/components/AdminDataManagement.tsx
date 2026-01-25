import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { AdminPlayersList } from "./AdminPlayersList";
import { AdminCoachesList } from "./AdminCoachesList";
import { AdminClubsList } from "./AdminClubsList";
import { AdminLeaguesList } from "./AdminLeaguesList";
import { AdminSeasonsLeaguesList } from "./AdminSeasonsLeaguesList";

type EntityTab = "players" | "coaches" | "clubs" | "leagues" | "seasons-leagues";

export function AdminDataManagement() {
  const [activeTab, setActiveTab] = useState<EntityTab>("clubs");

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Zarządzanie danymi</h1>
        <p className="text-muted-foreground mt-2">Dodawaj, edytuj i usuwaj wszystkie encje w systemie</p>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as EntityTab)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="players">Zawodnicy</TabsTrigger>
          <TabsTrigger value="coaches">Trenerzy</TabsTrigger>
          <TabsTrigger value="clubs">Kluby</TabsTrigger>
          <TabsTrigger value="leagues">Ligi</TabsTrigger>
          <TabsTrigger value="seasons-leagues">Sezony/Ligi</TabsTrigger>
        </TabsList>

        <TabsContent value="players">
          <Card>
            <CardHeader>
              <CardTitle>Zawodnicy</CardTitle>
              <CardDescription>Zarządzaj zawodnikami i ich powiązaniami z klubami w sezonach</CardDescription>
            </CardHeader>
            <CardContent>
              <AdminPlayersList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="coaches">
          <Card>
            <CardHeader>
              <CardTitle>Trenerzy</CardTitle>
              <CardDescription>Zarządzaj trenerami i ich powiązaniami z klubami w sezonach</CardDescription>
            </CardHeader>
            <CardContent>
              <AdminCoachesList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clubs">
          <Card>
            <CardHeader>
              <CardTitle>Kluby</CardTitle>
              <CardDescription>Zarządzaj klubami w systemie</CardDescription>
            </CardHeader>
            <CardContent>
              <AdminClubsList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leagues">
          <Card>
            <CardHeader>
              <CardTitle>Ligi</CardTitle>
              <CardDescription>Zarządzaj ligami w systemie</CardDescription>
            </CardHeader>
            <CardContent>
              <AdminLeaguesList />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seasons-leagues">
          <Card>
            <CardHeader>
              <CardTitle>Powiązania Klub-Liga-Sezon</CardTitle>
              <CardDescription>Zarządzaj przypisaniem klubów do lig w konkretnych sezonach</CardDescription>
            </CardHeader>
            <CardContent>
              <AdminSeasonsLeaguesList />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
