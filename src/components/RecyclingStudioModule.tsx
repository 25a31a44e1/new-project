import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Factory,
  Layers,
  Plus,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { ASSET_IMAGES, RECYCLING_PIPELINE_STAGES } from '../data/seedData';
import { PolymerType, ProductCategory } from '../types/ecoloop';
import { SafeImage } from './StatusIndicator';

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Planters',
  'Outdoor Furniture',
  'Storage',
  'Architectural Tiles',
  'Home Decor',
];

const PRODUCT_IMAGE_PRESETS = [
  { label: 'Terrazzo Planter', url: ASSET_IMAGES.productPlanter },
  { label: 'Civic Eco Bench', url: ASSET_IMAGES.productBench },
  { label: 'Sage Storage Set', url: ASSET_IMAGES.productCrates },
  { label: 'Marbled Eco Tiles', url: ASSET_IMAGES.productTiles },
];

export const RecyclingStudioModule: React.FC = () => {
  const {
    role,
    setRole,
    inventory,
    recyclingBatches,
    manufacturingRecords,
    advanceRecyclingBatch,
    createRecycledProduct,
    setActiveModule,
  } = useEcoLoop();

  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    recyclingBatches[0]?.id ?? ''
  );

  // Admin Product Creation Form State
  const [polymer, setPolymer] = useState<PolymerType>('HDPE #2');
  const [category, setCategory] = useState<ProductCategory>('Planters');
  const [productName, setProductName] = useState<string>('Faceted Urban Planter Edition II');
  const [imageUrl, setImageUrl] = useState<string>(ASSET_IMAGES.productPlanter);
  const [description, setDescription] = useState<string>(
    'Small-batch planter compression-moulded from verified urban HDPE bottle caps and rigid containers.'
  );
  const [quantity, setQuantity] = useState<string>('12');
  const [kgPerUnit, setKgPerUnit] = useState<string>('2.2');
  const [price, setPrice] = useState<string>('38');
  const [formError, setFormError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  const activeBatch =
    recyclingBatches.find((b) => b.id === selectedBatchId) ?? recyclingBatches[0] ?? null;
  const selectedInventory = inventory.find((i) => i.polymer === polymer) ?? inventory[0];
  const isCompatible = selectedInventory.compatibleCategories.includes(category);
  const requiredPlasticKg = Number(
    ((Number.parseFloat(quantity) || 0) * (Number.parseFloat(kgPerUnit) || 0)).toFixed(1)
  );

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPublishSuccess(null);

    const qtyNum = Math.max(1, Number.parseInt(quantity, 10) || 0);
    const kgNum = Math.max(0.5, Number.parseFloat(kgPerUnit) || 0);
    const priceNum = Math.max(5, Number.parseFloat(price) || 0);

    const res = createRecycledProduct({
      polymer,
      category,
      name: productName.trim(),
      imageUrl,
      description: description.trim(),
      quantity: qtyNum,
      kgPerUnit: kgNum,
      price: priceNum,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Failed to publish product.');
    } else {
      setPublishSuccess(productName.trim());
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive 8-Stage Recycling Process Visualization */}
      <section className="bg-white rounded-2xl border border-[#E1EAE5] p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#15803D]">
              Circular Material Transformation Simulation
            </div>
            <h2 className="font-display text-xl font-bold text-[#0F241B] mt-0.5">
              8-Stage Plastic-to-Product Recycling Pipeline
            </h2>
            <p className="text-xs text-[#526B5E] mt-1">
              Select a live waste batch below to inspect or advance its physical transformation stage.
            </p>
          </div>

          {activeBatch && (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={activeBatch.id}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#D7E4DD] bg-[#F7FAF8] font-mono text-xs text-[#0F241B]"
              >
                {recyclingBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batchCode} · {b.polymer} ({b.weightKg} kg)
                  </option>
                ))}
              </select>

              {activeBatch.currentStage < 8 && (
                <button
                  onClick={() => advanceRecyclingBatch(activeBatch.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Advance Batch Stage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Active Batch Telemetry Strip */}
        {activeBatch && (
          <div className="p-4 rounded-xl bg-[#0D281E] text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div>
                <span className="text-[#8FB3A2]">Batch Code: </span>
                <strong className="font-mono">{activeBatch.batchCode}</strong>
              </div>
              <span className="text-white/25">|</span>
              <div>
                <span className="text-[#8FB3A2]">Polymer: </span>
                <strong>{activeBatch.polymer}</strong>
              </div>
              <span className="text-white/25">|</span>
              <div>
                <span className="text-[#8FB3A2]">Mass: </span>
                <strong className="font-mono tabular-nums">{activeBatch.weightKg} kg</strong>
              </div>
              <span className="text-white/25">|</span>
              <div>
                <span className="text-[#8FB3A2]">Target Output: </span>
                <strong>{activeBatch.targetProduct}</strong>
              </div>
            </div>
            <div className="font-mono text-xs text-[#86EFAC] tabular-nums">
              Stage {activeBatch.currentStage} of 8 ({Math.round((activeBatch.currentStage / 8) * 100)}%)
            </div>
          </div>
        )}

        {/* 8-Stage Pipeline Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {RECYCLING_PIPELINE_STAGES.map((stage) => {
            const current = activeBatch?.currentStage ?? 1;
            const isCompleted = stage.step < current;
            const isCurrent = stage.step === current;
            return (
              <div
                key={stage.step}
                className={`p-4 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'bg-[#ECFDF3] border-[#15803D]'
                    : isCompleted
                      ? 'bg-[#F8FBF9] border-[#CFE3D8]'
                      : 'bg-white border-[#E7EEEA] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isCurrent || isCompleted ? 'text-[#15803D]' : 'text-[#7B9387]'
                    }`}
                  >
                    0{stage.step}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  ) : isCurrent ? (
                    <span className="text-[11px] font-semibold text-[#15803D]">In Progress</span>
                  ) : (
                    <span className="text-[11px] text-[#7B9387]">Queued</span>
                  )}
                </div>
                <div className="font-display text-sm font-semibold text-[#0F241B]">
                  {stage.title}
                </div>
                <p className="text-xs text-[#526B5E] mt-1 leading-relaxed">{stage.detail}</p>
                <div className="mt-3 h-1.5 rounded-full bg-[#E1EAE5] overflow-hidden">
                  <div
                    style={{
                      width: isCompleted ? '100%' : isCurrent ? '62%' : '0%',
                    }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isCurrent ? 'bg-[#16A34A]' : 'bg-[#15803D]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Raw Plastic Inventory + Admin Product Creation Studio */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Raw Plastic Inventory */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F241B]">
                  Available Sorted Plastic Inventory
                </h3>
                <p className="text-xs text-[#526B5E]">
                  Verified polymer stock ready for remanufacturing
                </p>
              </div>
              <Layers className="w-4 h-4 text-[#15803D]" />
            </div>

            <div className="space-y-3">
              {inventory.map((item) => (
                <div
                  key={item.polymer}
                  className="p-4 rounded-xl border border-[#E1EAE5] bg-[#FAFCFB] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#0D281E]">
                        {item.polymer}
                      </span>
                      <span className="text-xs text-[#526B5E] ml-2">{item.label}</span>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#15803D] tabular-nums">
                      {item.availableKg.toFixed(1)} kg
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4C6659] leading-relaxed">{item.note}</p>
                  <div className="text-[11px] text-[#355244]">
                    <span className="font-medium">Compatible Outputs:</span>{' '}
                    {item.compatibleCategories.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Creation Studio (Admin) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Recycled Product Creation Studio
              </h3>
              <p className="text-xs text-[#526B5E]">
                Transform available polymer inventory into finished goods and publish directly to the Marketplace.
              </p>
            </div>
            <Factory className="w-5 h-5 text-[#15803D]" />
          </div>

          {role !== 'admin' ? (
            <div className="p-6 rounded-xl bg-[#F6FAF8] border border-[#D7E6DE] text-center space-y-3">
              <ShieldAlert className="w-7 h-7 text-[#15803D] mx-auto" />
              <div className="text-sm font-semibold text-[#0F241B]">
                Administrator Access Required to Manufacture &amp; Publish Products
              </div>
              <p className="text-xs text-[#526B5E] max-w-md mx-auto">
                Switch to Administrator mode to allocate sorted plastic inventory, run prototype moulding batches, and list new recycled products online.
              </p>
              <button
                onClick={() => setRole('admin')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D281E] hover:bg-[#163D2E] text-white text-xs font-semibold"
              >
                Switch to Administrator Role
              </button>
            </div>
          ) : (
            <form onSubmit={handlePublishProduct} className="space-y-4">
              {publishSuccess && (
                <div className="p-3.5 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] flex items-center justify-between gap-3 text-xs text-[#166534]">
                  <span>
                    <strong>{publishSuccess}</strong> manufactured and published to the Recycled Marketplace.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModule('marketplace')}
                    className="font-semibold underline whitespace-nowrap"
                  >
                    View in Store
                  </button>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#153024]">
                    Plastic Inventory Stream
                  </label>
                  <select
                    value={polymer}
                    onChange={(e) => setPolymer(e.target.value as PolymerType)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-xs text-[#0F241B] bg-white"
                  >
                    {inventory.map((inv) => (
                      <option key={inv.polymer} value={inv.polymer}>
                        {inv.polymer} ({inv.availableKg.toFixed(1)} kg available)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#153024]">
                    Product Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-xs text-[#0F241B] bg-white"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!isCompatible && (
                <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                  Material Constraint: <strong>{polymer}</strong> cannot be moulded into{' '}
                  <strong>{category}</strong>. Compatible categories:{' '}
                  {selectedInventory.compatibleCategories.join(', ')}.
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#153024]">Product Name</label>
                <input
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-sm text-[#0F241B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-4">
                  <SafeImage
                    src={imageUrl}
                    alt={productName}
                    className="w-full h-28 rounded-lg object-cover border border-[#E1EAE5]"
                  />
                </div>
                <div className="sm:col-span-8 space-y-2">
                  <div className="text-xs font-semibold text-[#153024]">Product Image</div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRODUCT_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`px-2 py-1 rounded text-[11px] border ${
                          imageUrl === preset.url
                            ? 'bg-[#0D281E] text-white border-[#0D281E]'
                            : 'bg-white text-[#4C6659] border-[#D7E4DD]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-medium cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Upload Custom Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#153024]">
                  Product Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-xs text-[#0F241B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#153024]">Units to Produce</label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] font-mono text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#153024]">Plastic / Unit (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    required
                    value={kgPerUnit}
                    onChange={(e) => setKgPerUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] font-mono text-xs tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#153024]">Selling Price ($)</label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] font-mono text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EDF2EF]">
                <div className="text-xs text-[#4C6659] tabular-nums">
                  Batch Consumption:{' '}
                  <strong className="text-[#0F241B] font-mono">{requiredPlasticKg} kg</strong> of{' '}
                  {polymer}
                </div>
                <button
                  type="submit"
                  disabled={!isCompatible}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:bg-[#9BB5A8] text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Manufacture &amp; Publish Product</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Manufacturing Records Ledger */}
      <section className="bg-white rounded-xl border border-[#E1EAE5] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F241B]">
              Manufacturing &amp; Origin Traceability Records
            </h3>
            <p className="text-xs text-[#526B5E]">
              Every finished item mapped to raw diverted polymer stock (prototype simulation).
            </p>
          </div>
          <span className="font-mono text-xs text-[#526B5E] tabular-nums">
            {manufacturingRecords.length} batches
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E1EAE5] text-[#526B5E]">
                <th className="py-2.5 pr-4 font-semibold">Batch ID</th>
                <th className="py-2.5 pr-4 font-semibold">Date</th>
                <th className="py-2.5 pr-4 font-semibold">Product Manufactured</th>
                <th className="py-2.5 pr-4 font-semibold">Polymer Feedstock</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Plastic Used</th>
                <th className="py-2.5 pr-4 text-right font-semibold">Units</th>
                <th className="py-2.5 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2EF]">
              {manufacturingRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F8FBF9]">
                  <td className="py-3 pr-4 font-mono text-[#0F241B]">{rec.id}</td>
                  <td className="py-3 pr-4 font-mono text-[#526B5E] tabular-nums">{rec.date}</td>
                  <td className="py-3 pr-4 font-medium text-[#153024]">
                    {rec.productName} · <span className="text-[#526B5E]">{rec.category}</span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#355244]">{rec.polymerUsed}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {rec.plasticConsumedKg} kg
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">
                    {rec.unitsProduced}
                  </td>
                  <td className="py-3 text-right font-medium text-[#15803D]">{rec.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
