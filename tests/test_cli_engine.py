"""Unit tests for HydroTwin CLI entrypoints."""

import pytest
from src.cli import create_parser, run_simulate, run_route


def test_cli_parser_subcommands():
    parser = create_parser()

    # Simulate parsing
    args_sim = parser.parse_args(["simulate", "--scenario", "minxiong", "--timesteps", "60", "--format", "json"])
    assert args_sim.command == "simulate"
    assert args_sim.scenario == "minxiong"
    assert args_sim.timesteps == 60
    assert args_sim.format == "json"

    # Route parsing
    args_route = parser.parse_args(["route", "--origin", "23.55,120.43", "--destination", "Shelter-A"])
    assert args_route.command == "route"
    assert args_route.origin == "23.55,120.43"
    assert args_route.destination == "Shelter-A"

    # Server parsing
    args_serv = parser.parse_args(["server", "--port", "8000", "--host", "0.0.0.0"])
    assert args_serv.command == "server"
    assert args_serv.port == 8000


def test_cli_run_simulate_minxiong(capsys):
    parser = create_parser()
    args = parser.parse_args(["simulate", "--scenario", "minxiong", "--timesteps", "60", "--format", "json"])
    ret = run_simulate(args)
    assert ret == 0

    captured = capsys.readouterr()
    assert "pde_mass_continuity_residual" in captured.out
    assert "nse_nash_sutcliffe" in captured.out


def test_cli_run_simulate_wayanad(capsys):
    parser = create_parser()
    args = parser.parse_args(["simulate", "--scenario", "wayanad", "--timesteps", "30"])
    ret = run_simulate(args)
    assert ret == 0

    captured = capsys.readouterr()
    assert "PINN 2D SAINT-VENANT SIMULATION INFERENCE" in captured.out
    assert "R_mass" in captured.out


def test_cli_run_route_dry(capsys):
    parser = create_parser()
    args = parser.parse_args(["route", "--origin", "23.57,120.45", "--destination", "Shelter-A", "--flood-step", "0"])
    ret = run_route(args)
    assert ret == 0

    captured = capsys.readouterr()
    assert "DYNAMIC DIJKSTRA EVACUATION ROUTING" in captured.out
