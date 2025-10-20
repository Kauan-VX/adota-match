# 🐾 Gestão de Pets

## Visão Geral

Pets são o centro do sistema Adopt Spark. Toda adoção começa com um pet registrado por uma instituição. Este documento cobre criação, edição, busca e visualização de pets.

---

## 📋 Fluxo de Pet

### 1️⃣ Criar Pet (Instituição)

```
Instituição faz login
         ↓
Clica "Adicionar Pet"
         ↓
Preenche formulário:
  - Nome, espécie, raça
  - Tamanho, idade, cor
  - Descrição, fotos
         ↓
Upload de fotos (Supabase Storage)
         ↓
INSERT em tabela pets
  - user_id = UUID da instituição
  - status = 'available'
         ↓
INSERT em pet_photos
         ↓
Pet aparece no site
```

### 2️⃣ Editar Pet

```
Instituição abre pet
         ↓
Clica "Editar"
         ↓
Modifica dados
         ↓
UPDATE pets (apenas por criador)
         ↓
RLS bloqueia se não for criador
```

### 3️⃣ Pet Adotado

```
Adoção aprovada
         ↓
UPDATE pets SET status = 'adopted'
         ↓
UPDATE adoptions SET status = 'completed'
         ↓
Pet sai da lista de disponíveis
         ↓
Instituição vê em histórico
```

---

## 🗃️ Tabela pets

### Schema

```sql
CREATE TABLE pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(user_id),
  name TEXT NOT NULL,
  species TEXT NOT NULL,  -- 'dog', 'cat', 'bird', 'rabbit', 'other'
  breed_id UUID REFERENCES breeds(id),
  size TEXT NOT NULL,     -- 'small', 'medium', 'large'
  age_years INTEGER,
  age_months INTEGER,
  color TEXT,
  weight_kg DECIMAL,
  gender TEXT,            -- 'M', 'F'
  vaccination_status TEXT DEFAULT 'not_started',
  neutered BOOLEAN DEFAULT false,
  microchip_id TEXT,
  medical_history TEXT,
  personality TEXT[],     -- Array: ['friendly', 'active', ...]
  description TEXT NOT NULL,
  status TEXT DEFAULT 'available',  -- 'available', 'adopted', 'pending'
  photos JSONB,           -- Array de foto URLs
  requirements TEXT,      -- Requisitos para adoção
  adoption_fee DECIMAL,   -- Valor em R$
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  adopted_date TIMESTAMP
);
```

---

## 🖼️ Fotos de Pet

### Tabela pet_photos

```sql
CREATE TABLE pet_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  uploaded_at TIMESTAMP DEFAULT NOW(),
  is_primary BOOLEAN DEFAULT false,
  photo_order INTEGER
);
```

### Upload de Fotos

```typescript
// src/lib/storage.ts

import { supabase } from "@/integrations/supabase/client";

export async function uploadPetPhotos(
  petId: string,
  files: File[]
): Promise<string[]> {
  const uploadedUrls: string[] = [];

  for (const file of files) {
    // Gerar nome único
    const filename = `${petId}/${Date.now()}_${file.name}`;
    const path = `pet-photos/${filename}`;

    // Upload
    const { error: uploadError } = await supabase.storage
      .from("pet-photos")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      continue;
    }

    // Get URL public
    const { data } = supabase.storage.from("pet-photos").getPublicUrl(path);

    uploadedUrls.push(data.publicUrl);

    // Salvar no banco
    await supabase.from("pet_photos").insert({
      pet_id: petId,
      url: data.publicUrl,
      storage_path: path,
      is_primary: uploadedUrls.length === 1, // Primeira é primária
    });
  }

  return uploadedUrls;
}
```

---

## 🔍 Buscar e Listar Pets

### Query Básica

```typescript
// src/hooks/use-pets.ts

import { supabase } from "@/integrations/supabase/client";

export function usePets(filters?: {
  species?: string;
  size?: string;
  city?: string;
  status?: string;
}) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function loadPets() {
      try {
        let query = supabase.from("pets").select(`
          *,
          breed:breed_id(*),
          institution:user_id(full_name, city),
          photos:pet_photos(*)
        `);

        // Aplicar filtros
        if (filters?.status) {
          query = query.eq("status", filters.status);
        }
        if (filters?.species) {
          query = query.eq("species", filters.species);
        }
        if (filters?.size) {
          query = query.eq("size", filters.size);
        }

        // Ordenar por criação recente
        query = query.order("created_at", { ascending: false });

        const { data, error } = await query;

        if (error) throw error;
        setPets(data || []);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setLoading(false);
      }
    }

    loadPets();
  }, [filters]);

  return { pets, loading, error };
}
```

### Com Paginação

```typescript
export function usePetsPaginated(page = 1, limit = 12, filters?: PetFilters) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPets() {
      const offset = (page - 1) * limit;

      // Query com count
      const { data, count, error } = await supabase
        .from("pets")
        .select("*", { count: "exact" })
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (!error) {
        setPets(data || []);
        setTotal(count || 0);
      }

      setLoading(false);
    }

    loadPets();
  }, [page, limit]);

  const totalPages = Math.ceil(total / limit);

  return { pets, total, totalPages, loading };
}
```

### Busca por Nome

```typescript
// Search em tempo real
function usePetSearch(query: string) {
  const [results, setResults] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce a busca
  const debouncedSearch = useDebounce(query, 300);

  useEffect(() => {
    if (!debouncedSearch.trim()) {
      setResults([]);
      return;
    }

    async function search() {
      setLoading(true);
      const { data } = await supabase
        .from("pets")
        .select("*")
        .ilike("name", `%${debouncedSearch}%`)
        .eq("status", "available")
        .limit(10);

      setResults(data || []);
      setLoading(false);
    }

    search();
  }, [debouncedSearch]);

  return { results, loading };
}
```

---

## ✏️ Criar/Editar Pet

### Hook useCreatePet

```typescript
export function useCreatePet() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function createPet(data: PetFormData) {
    setLoading(true);
    setError(null);

    try {
      const { user } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // 1. Criar pet
      const { data: pet, error: insertError } = await supabase
        .from("pets")
        .insert([
          {
            user_id: user.id,
            name: data.name,
            species: data.species,
            breed_id: data.breed_id,
            size: data.size,
            age_years: data.age_years,
            age_months: data.age_months,
            color: data.color,
            weight_kg: data.weight_kg,
            gender: data.gender,
            description: data.description,
            status: "available",
            vaccination_status: data.vaccination_status,
            neutered: data.neutered,
            requirements: data.requirements,
            adoption_fee: data.adoption_fee,
            personality: data.personality,
          },
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      // 2. Upload fotos (se tiver)
      if (data.photos && data.photos.length > 0) {
        await uploadPetPhotos(pet.id, data.photos);
      }

      return pet;
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error");
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return { createPet, loading, error };
}
```

### Hook useUpdatePet

```typescript
export function useUpdatePet(petId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function updatePet(data: Partial<PetFormData>) {
    setLoading(true);
    setError(null);

    try {
      const { user } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Verificar se é o criador
      const { data: pet } = await supabase
        .from("pets")
        .select("user_id")
        .eq("id", petId)
        .single();

      if (pet?.user_id !== user.id) {
        throw new Error("Sem permissão para editar");
      }

      // Update
      const { error: updateError } = await supabase
        .from("pets")
        .update(data)
        .eq("id", petId);

      if (updateError) throw updateError;

      return true;
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error");
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return { updatePet, loading, error };
}
```

---

## 🗑️ Deletar Pet

```typescript
export function useDeletePet(petId: string) {
  const [loading, setLoading] = useState(false);

  async function deletePet() {
    setLoading(true);

    try {
      const { user } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // 1. Deletar fotos do storage
      const { data: photos } = await supabase
        .from("pet_photos")
        .select("storage_path")
        .eq("pet_id", petId);

      for (const photo of photos || []) {
        await supabase.storage.from("pet-photos").remove([photo.storage_path]);
      }

      // 2. Deletar registros do banco (cascata remove photos)
      const { error } = await supabase
        .from("pets")
        .delete()
        .eq("id", petId)
        .eq("user_id", user.id); // Apenas criador pode deletar

      if (error) throw error;
      return true;
    } finally {
      setLoading(false);
    }
  }

  return { deletePet, loading };
}
```

---

## 🏆 RLS Policies para Pets

```sql
-- Policy: Qualquer um pode VER pets disponíveis
CREATE POLICY "view_available_pets" ON pets
  FOR SELECT
  USING (status = 'available');

-- Policy: Instituição vê seus próprios pets (disponível ou não)
CREATE POLICY "institution_see_own_pets" ON pets
  FOR SELECT
  USING (user_id = auth.uid());

-- Policy: Admin vê tudo
CREATE POLICY "admin_all_pets" ON pets
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Policy: Apenas instituição pode INSERT
CREATE POLICY "institution_create_pets" ON pets
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid() AND
    has_role(auth.uid(), 'institution'::app_role)
  );

-- Policy: Apenas criador pode UPDATE seu pet
CREATE POLICY "owner_update_pet" ON pets
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policy: Admin pode atualizar status
CREATE POLICY "admin_update_pet_status" ON pets
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Policy: Apenas criador pode DELETE
CREATE POLICY "owner_delete_pet" ON pets
  FOR DELETE
  USING (user_id = auth.uid());
```

---

## 🎨 Componente PetCard

```typescript
// src/components/cards/PetCard/index.tsx

interface PetCardProps {
  pet: Pet;
  onClick?: (petId: string) => void;
  showActions?: boolean;
}

export function PetCard({ pet, onClick, showActions = false }: PetCardProps) {
  const primaryPhoto =
    pet.photos?.find((p) => p.is_primary)?.url || pet.photos?.[0]?.url;

  return (
    <div
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg cursor-pointer"
      onClick={() => onClick?.(pet.id)}
    >
      {/* Foto */}
      {primaryPhoto && (
        <img
          src={primaryPhoto}
          alt={pet.name}
          className="w-full h-48 object-cover"
        />
      )}

      {/* Info */}
      <div className="p-4">
        <h3 className="text-lg font-bold">{pet.name}</h3>
        <p className="text-sm text-gray-600">
          {pet.species} • {pet.size}
        </p>

        {pet.age_years !== undefined && (
          <p className="text-sm text-gray-600">
            {pet.age_years}
            {pet.age_months ? ` anos e ${pet.age_months} meses` : " anos"}
          </p>
        )}

        <p className="text-sm mt-2 line-clamp-2">{pet.description}</p>

        {/* Status badge */}
        <div className="mt-3">
          <span
            className={`px-2 py-1 rounded text-xs font-semibold ${
              pet.status === "available"
                ? "bg-green-100 text-green-800"
                : pet.status === "adopted"
                ? "bg-blue-100 text-blue-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {pet.status === "available"
              ? "Disponível"
              : pet.status === "adopted"
              ? "Adotado"
              : "Pendente"}
          </span>
        </div>

        {/* Ações (para instituição) */}
        {showActions && (
          <div className="mt-3 flex gap-2">
            <button className="flex-1 bg-blue-500 text-white text-sm py-1 rounded">
              Editar
            </button>
            <button className="flex-1 bg-red-500 text-white text-sm py-1 rounded">
              Deletar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 📱 Página de Detalhes do Pet

```typescript
// src/pages/pets/[id].tsx

import { useParams } from "react-router-dom";
import { usePetDetail } from "@/hooks/use-pet-detail";

export function PetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { pet, loading, error } = usePetDetail(id!);

  if (loading) return <div>Carregando...</div>;
  if (error) return <div>Erro: {error.message}</div>;
  if (!pet) return <div>Pet não encontrado</div>;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Galeria de fotos */}
      <PhotoGallery photos={pet.photos} />

      {/* Informações */}
      <div className="bg-white p-6 rounded-lg shadow mt-4">
        <h1 className="text-3xl font-bold">{pet.name}</h1>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <p className="text-gray-600">Espécie</p>
            <p className="font-semibold">{pet.species}</p>
          </div>
          <div>
            <p className="text-gray-600">Tamanho</p>
            <p className="font-semibold">{pet.size}</p>
          </div>
          <div>
            <p className="text-gray-600">Idade</p>
            <p className="font-semibold">
              {pet.age_years} anos {pet.age_months} meses
            </p>
          </div>
          <div>
            <p className="text-gray-600">Gênero</p>
            <p className="font-semibold">
              {pet.gender === "M" ? "Macho" : "Fêmea"}
            </p>
          </div>
        </div>

        {/* Descrição */}
        <div className="mt-6">
          <h2 className="text-xl font-bold">Sobre {pet.name}</h2>
          <p className="text-gray-700 mt-2">{pet.description}</p>
        </div>

        {/* Botão de adoção */}
        <button className="mt-6 w-full bg-green-500 text-white py-3 rounded-lg font-bold">
          Quero Adotar {pet.name}
        </button>
      </div>
    </div>
  );
}
```

---

## 🐕 Raças (Breeds)

### Tabela breeds

```sql
CREATE TABLE breeds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  species TEXT NOT NULL,  -- 'dog', 'cat', etc
  size_category TEXT,     -- 'small', 'medium', 'large'
  description TEXT,
  life_expectancy TEXT,
  temperament TEXT,
  common_health_issues TEXT
);
```

### Popular Breeds

```typescript
// Exemplos para popular no banco
const commonDogBreeds = [
  { name: "Poodle", species: "dog", size_category: "small" },
  { name: "Labrador", species: "dog", size_category: "large" },
  { name: "German Shepherd", species: "dog", size_category: "large" },
  { name: "Beagle", species: "dog", size_category: "medium" },
  // ... mais raças
];

const commonCatBreeds = [
  { name: "Siamês", species: "cat", size_category: "small" },
  { name: "Persa", species: "cat", size_category: "small" },
  { name: "Maine Coon", species: "cat", size_category: "large" },
  // ... mais raças
];
```

---

## 🔧 Debug

```typescript
// Ver todos os pets
const { data } = await supabase
  .from("pets")
  .select("*")
  .order("created_at", { ascending: false });

console.table(data);

// Ver fotos de um pet
const { data: photos } = await supabase
  .from("pet_photos")
  .select("*")
  .eq("pet_id", "pet-uuid");

console.table(photos);

// Ver pets de uma instituição
const { data: instPets } = await supabase
  .from("pets")
  .select("*")
  .eq("user_id", "institution-uuid");

console.table(instPets);
```

---

**Última atualização:** 19 de outubro de 2025

**Veja também:**

- `08_ADOCOES.md` - Fluxo de adoção
- `14_DATABASE.md` - Schema completo
- `06_PERMISSOES.md` - RLS policies
