"""
FertiOpt-AI Pipeline Package
Central orchestration layer for the smart farming intelligence system.
"""

from .smart_farming_pipeline import run_complete_farm_analysis   # legacy 14-step (backward compat)
from .farm_pipeline_15 import run_15_stage_pipeline, run_multi_crop_pipeline  # 15-stage & multi-crop

__all__ = ['run_complete_farm_analysis', 'run_15_stage_pipeline', 'run_multi_crop_pipeline']

