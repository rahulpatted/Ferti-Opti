"""
Unified Agricultural Provenance & Governance API Contract
backend/schemas/provenance_contract.py

Authoritative schema enforcing UAS Dharwad Package of Practices provenance,
scope taxonomy, dual status taxonomies, and geographic isolation invariants.

Governance Invariants:
1. Every agricultural advisory must carry structured provenance metadata.
2. Dual Status Taxonomy:
   - governance_status: VERIFIED_PRIMARY | DERIVED | ENGINE_OUTPUT | BLOCKED | NOT_COVERED
   - agronomic_status: PRIMARY_PRESCRIPTION | DERIVED_CALCULATION | REFERENCE_ONLY | CONDITIONAL | UNKNOWN
3. Four-Tier Scope Taxonomy:
   - GENERAL_UAS_GUIDANCE | ARS_GANGAVATI_REFERENCE | GADAG_ACTIVE_ENGINE | DERIVED
4. Geographic Invariant:
   - ARS_GANGAVATI_REFERENCE outputs must NEVER have agronomic_status = PRIMARY_PRESCRIPTION for Gadag.
5. Invariant Separation:
   - DERIVED calculations are never misrepresented as PRIMARY_SOURCE facts.
   - NOT_COVERED outputs are explicitly flagged without false compatibility claims.
"""

from typing import Dict, Any, List, Optional, Literal, Union
from pydantic import BaseModel, Field, field_validator, model_validator


GovernanceStatus = Literal[
    "VERIFIED_PRIMARY",
    "DERIVED",
    "ENGINE_OUTPUT",
    "BLOCKED",
    "NOT_COVERED"
]

AgronomicStatus = Literal[
    "PRIMARY_PRESCRIPTION",
    "DERIVED_CALCULATION",
    "REFERENCE_ONLY",
    "CONDITIONAL",
    "UNKNOWN"
]

SourceScope = Literal[
    "GENERAL_UAS_GUIDANCE",
    "ARS_GANGAVATI_REFERENCE",
    "GADAG_ACTIVE_ENGINE",
    "DERIVED"
]

TextClassification = Literal[
    "PRIMARY_SOURCE",
    "NORMALIZED_PRIMARY",
    "DERIVED",
    "ENGINE"
]

AgriculturalDomain = Literal[
    "FERTILIZER",
    "SOIL",
    "WEED",
    "IRRIGATION",
    "COMPATIBILITY"
]


class LocationContext(BaseModel):
    district: str = Field(default="Gadag", description="Target district name")
    taluk: Optional[str] = Field(default=None, description="Taluk name (e.g. Shirahatti, Ron)")
    zone: Optional[Union[int, str]] = Field(default=3, description="Agro-climatic zone (e.g. Zone 3, Zone 8)")


class ProvenanceMetadata(BaseModel):
    source_authority: str = Field(
        default="UAS Dharwad Package of Practices (2014)",
        description="Authoritative source publication"
    )
    chapter: Optional[int] = Field(default=None, description="Chapter number in UAS PoP")
    book_page: Optional[Union[int, str]] = Field(default=None, description="Printed book page number(s)")
    pdf_page: Optional[Union[int, str]] = Field(default=None, description="PDF digital page number(s)")
    source_scope: SourceScope = Field(
        default="GENERAL_UAS_GUIDANCE",
        description="Geographic/agronomic scope of the source rule"
    )
    text_classification: TextClassification = Field(
        default="NORMALIZED_PRIMARY",
        description="Classification of underlying prescription"
    )
    governance_status: GovernanceStatus = Field(
        default="VERIFIED_PRIMARY",
        description="How the output is governed and verified against PoP"
    )
    agronomic_status: AgronomicStatus = Field(
        default="PRIMARY_PRESCRIPTION",
        description="What kind of agronomic recommendation this output represents"
    )
    primary_facts: List[str] = Field(
        default_factory=list,
        description="Direct, normalized UAS PoP facts"
    )
    derived_calculations: List[str] = Field(
        default_factory=list,
        description="Mathematical conversions or linear algebra combinations"
    )
    engine_decisions: List[str] = Field(
        default_factory=list,
        description="Software-level threshold evaluations, filtering, or warning logic"
    )
    assumptions_and_limits: List[str] = Field(
        default_factory=list,
        description="Explicit boundaries, caveats, or regional limits"
    )


class UnifiedAgriculturalAdvisory(BaseModel):
    recommendation_id: str = Field(description="Unique deterministic or generated identifier")
    domain: AgriculturalDomain = Field(description="Agricultural domain of advisory")
    crop_id: Optional[str] = Field(default=None, description="Canonical crop ID if applicable")
    location_context: LocationContext = Field(default_factory=LocationContext)
    advisory_payload: Dict[str, Any] = Field(default_factory=dict, description="Domain-specific recommendation payload")
    provenance_metadata: ProvenanceMetadata = Field(description="Full traceability metadata")

    @model_validator(mode="after")
    def validate_governance_invariants(self) -> "UnifiedAgriculturalAdvisory":
        prov = self.provenance_metadata
        loc = self.location_context

        # Invariant 1: Geographic Isolation for Gangavati
        if prov.source_scope == "ARS_GANGAVATI_REFERENCE":
            if loc.district.strip().lower() == "gadag" and prov.agronomic_status == "PRIMARY_PRESCRIPTION":
                raise ValueError(
                    "GEOGRAPHIC ISOLATION VIOLATION: ARS Gangavati empirical reference data cannot be emitted as a "
                    "PRIMARY_PRESCRIPTION for Gadag district. It must be marked REFERENCE_ONLY or CONDITIONAL."
                )

        # Invariant 2: Unlisted / Not Covered handling
        if prov.governance_status == "NOT_COVERED":
            if prov.agronomic_status == "PRIMARY_PRESCRIPTION":
                raise ValueError(
                    "GOVERNANCE VIOLATION: Unlisted / NOT_COVERED items cannot be marked as PRIMARY_PRESCRIPTION."
                )

        # Invariant 3: Derived Separation
        if prov.governance_status == "DERIVED":
            if prov.agronomic_status == "PRIMARY_PRESCRIPTION":
                raise ValueError(
                    "GOVERNANCE VIOLATION: DERIVED governance status cannot claim PRIMARY_PRESCRIPTION. It must be marked DERIVED_CALCULATION."
                )
            if prov.text_classification == "PRIMARY_SOURCE" and not prov.derived_calculations:
                raise ValueError(
                    "PROVENANCE VIOLATION: DERIVED governance status requires explicit derived_calculations metadata."
                )

        return self


# ===========================================================================
# Contract Builder Helpers for Module Integration
# ===========================================================================

def create_soil_advisory_contract(
    recommendation_id: str,
    diagnostic_payload: Dict[str, Any],
    location: Optional[LocationContext] = None
) -> UnifiedAgriculturalAdvisory:
    """Wraps Chapter 8 Soil Health diagnostic payload in standard contract."""
    return UnifiedAgriculturalAdvisory(
        recommendation_id=recommendation_id,
        domain="SOIL",
        location_context=location or LocationContext(),
        advisory_payload=diagnostic_payload,
        provenance_metadata=ProvenanceMetadata(
            source_authority="UAS Dharwad Package of Practices (2014)",
            chapter=8,
            book_page=285,
            pdf_page=158,
            source_scope="GENERAL_UAS_GUIDANCE",
            text_classification="NORMALIZED_PRIMARY",
            governance_status="VERIFIED_PRIMARY",
            agronomic_status="PRIMARY_PRESCRIPTION",
            primary_facts=["UAS Dharwad Chapter 8 soil fertility classification rating bins"],
            engine_decisions=["Discrete boundary operator evaluation (<, <=, >, >=)"],
            assumptions_and_limits=["Pure diagnostic health classification; zero automatic fertilizer coupling"]
        )
    )


def create_fertilizer_advisory_contract(
    recommendation_id: str,
    crop_id: str,
    fertilizer_payload: Dict[str, Any],
    is_substituted: bool = False,
    location: Optional[LocationContext] = None
) -> UnifiedAgriculturalAdvisory:
    """Wraps Stage 7 Fertilizer recommendation payload in standard contract."""
    gov_status: GovernanceStatus = "DERIVED" if is_substituted else "VERIFIED_PRIMARY"
    agron_status: AgronomicStatus = "DERIVED_CALCULATION" if is_substituted else "PRIMARY_PRESCRIPTION"
    text_cls: TextClassification = "DERIVED" if is_substituted else "NORMALIZED_PRIMARY"

    primary_facts = ["UAS Dharwad Chapter 1/7 base NPK RDF and FYM requirements"]
    derived_calcs = []
    if is_substituted:
        derived_calcs.append("Chapter 9 commercial grade linear algebra nutrient equivalence combination")

    return UnifiedAgriculturalAdvisory(
        recommendation_id=recommendation_id,
        domain="FERTILIZER",
        crop_id=crop_id,
        location_context=location or LocationContext(),
        advisory_payload=fertilizer_payload,
        provenance_metadata=ProvenanceMetadata(
            source_authority="UAS Dharwad Package of Practices (2014)",
            chapter=9 if is_substituted else 1,
            book_page=289 if is_substituted else 1,
            pdf_page=162 if is_substituted else 1,
            source_scope="GENERAL_UAS_GUIDANCE",
            text_classification=text_cls,
            governance_status=gov_status,
            agronomic_status=agron_status,
            primary_facts=primary_facts,
            derived_calculations=derived_calcs,
            engine_decisions=["Soil fertility rating bin adjustment (+25% / 0% / -25%)"],
            assumptions_and_limits=["Single-source UAS Dharwad PoP RDF authority"]
        )
    )


def create_weed_advisory_contract(
    recommendation_id: str,
    crop_id: str,
    weed_payload: Dict[str, Any],
    location: Optional[LocationContext] = None
) -> UnifiedAgriculturalAdvisory:
    """Wraps Chapter 10 Weed Intelligence plan in standard contract."""
    return UnifiedAgriculturalAdvisory(
        recommendation_id=recommendation_id,
        domain="WEED",
        crop_id=crop_id,
        location_context=location or LocationContext(),
        advisory_payload=weed_payload,
        provenance_metadata=ProvenanceMetadata(
            source_authority="UAS Dharwad Package of Practices (2014)",
            chapter=10,
            book_page=291,
            pdf_page=163,
            source_scope="GENERAL_UAS_GUIDANCE",
            text_classification="NORMALIZED_PRIMARY",
            governance_status="VERIFIED_PRIMARY",
            agronomic_status="PRIMARY_PRESCRIPTION",
            primary_facts=["UAS Dharwad Chapter 10 crop-specific herbicide formulation and rate prescriptions"],
            derived_calculations=["Acre/Hectare plot dosage scaling"],
            engine_decisions=["DAS timing window filtering and neutral alternatives listing"],
            assumptions_and_limits=["Zero agronomic superlatives; strict crop-entity isolation"]
        )
    )


def create_compatibility_advisory_contract(
    recommendation_id: str,
    compatibility_payload: Dict[str, Any],
    location: Optional[LocationContext] = None
) -> UnifiedAgriculturalAdvisory:
    """Wraps Chapter 11 Cross-Input Compatibility verdict in standard contract."""
    verdict = compatibility_payload.get("verdict", "")
    is_blocked = verdict == "BLOCK_DIRECT_MIX"
    is_uncovered = verdict == "NO_UAS_PROHIBITION_RECORDED" or compatibility_payload.get("status") == "NOT_COVERED_BY_UAS_RULES"

    gov_status: GovernanceStatus = "BLOCKED" if is_blocked else ("NOT_COVERED" if is_uncovered else "VERIFIED_PRIMARY")
    agron_status: AgronomicStatus = "CONDITIONAL" if is_blocked else ("UNKNOWN" if is_uncovered else "PRIMARY_PRESCRIPTION")

    return UnifiedAgriculturalAdvisory(
        recommendation_id=recommendation_id,
        domain="COMPATIBILITY",
        location_context=location or LocationContext(),
        advisory_payload=compatibility_payload,
        provenance_metadata=ProvenanceMetadata(
            source_authority="UAS Dharwad Package of Practices (2014)",
            chapter=11,
            book_page=305,
            pdf_page=169,
            source_scope="GENERAL_UAS_GUIDANCE",
            text_classification="NORMALIZED_PRIMARY",
            governance_status=gov_status,
            agronomic_status=agron_status,
            primary_facts=["UAS Dharwad Chapter 11 physical blend prohibitions and seed treatment sequence rules"],
            engine_decisions=["Pairwise combinatorial evaluation across input set"],
            assumptions_and_limits=["Absence of a prohibition rule does NOT imply verified compatibility"]
        )
    )


def create_irrigation_advisory_contract(
    recommendation_id: str,
    crop_id: str,
    irrigation_payload: Dict[str, Any],
    is_gangavati_schedule: bool = False,
    location: Optional[LocationContext] = None
) -> UnifiedAgriculturalAdvisory:
    """Wraps Stage 8 / Chapter 7 Irrigation advisory in standard contract."""
    loc = location or LocationContext()
    
    if is_gangavati_schedule:
        return UnifiedAgriculturalAdvisory(
            recommendation_id=recommendation_id,
            domain="IRRIGATION",
            crop_id=crop_id,
            location_context=loc,
            advisory_payload=irrigation_payload,
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad Package of Practices (2014)",
                chapter=7,
                book_page=278,
                pdf_page=155,
                source_scope="ARS_GANGAVATI_REFERENCE",
                text_classification="NORMALIZED_PRIMARY",
                governance_status="VERIFIED_PRIMARY",
                agronomic_status="REFERENCE_ONLY",
                primary_facts=["ARS Gangavati empirical research station monthly runtime schedules"],
                engine_decisions=["Reference table lookup; strictly barred from active Gadag scheduling"],
                assumptions_and_limits=["Empirically calibrated to Gangavati pan evaporation; not a Gadag prescription"]
            )
        )
    else:
        return UnifiedAgriculturalAdvisory(
            recommendation_id=recommendation_id,
            domain="IRRIGATION",
            crop_id=crop_id,
            location_context=loc,
            advisory_payload=irrigation_payload,
            provenance_metadata=ProvenanceMetadata(
                source_authority="UAS Dharwad Package of Practices (2014) & FAO-56 Penman-Monteith",
                chapter=1,
                book_page=1,
                pdf_page=1,
                source_scope="GADAG_ACTIVE_ENGINE",
                text_classification="DERIVED",
                governance_status="DERIVED",
                agronomic_status="DERIVED_CALCULATION",
                primary_facts=["UAS stage-wise critical irrigation timings and moisture sensitive stages"],
                derived_calculations=["Daily ET0 via Penman-Monteith, ETc = ET0 * Kc, and soil AWC depletion deficit"],
                engine_decisions=["Dynamic weather integration, rainfall deficit substitution, and waterlogging defense"],
                assumptions_and_limits=["Authoritative dynamic irrigation scheduler for Gadag district"]
            )
        )
