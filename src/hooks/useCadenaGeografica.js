import { useState, useEffect } from 'react';
import { departamentoService } from '../services/departamento.service';
import { provinciaService } from '../services/provincia.service';
import { regionalService } from '../services/regional.service';
import { comunidadService } from '../services/comunidad.service';

export function useCadenaGeografica(activar, codDep, codProv, codReg = null) {
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [regionales, setRegionales] = useState([]);
  const [comunidades, setComunidades] = useState([]);

  // Cargar departamentos al activarse
  useEffect(() => {
    if (activar) {
      departamentoService.listar()
        .then(res => setDepartamentos(res.data.datos || []))
        .catch(() => setDepartamentos([]));
    }
  }, [activar]);

  // Cargar provincias cuando cambia el código de departamento
  useEffect(() => {
    if (!activar) return;
    if (codDep) {
      provinciaService.listar({ cod_dep: codDep })
        .then(res => setProvincias(res.data.datos || []))
        .catch(() => setProvincias([]));
    } else {
      setProvincias([]);
    }
  }, [codDep, activar]);

  // Cargar regionales cuando cambia el código de provincia
  useEffect(() => {
    if (!activar) return;
    if (codProv) {
      regionalService.listar({ cod_prov: codProv })
        .then(res => setRegionales(res.data.datos || []))
        .catch(() => setRegionales([]));
    } else {
      setRegionales([]);
    }
  }, [codProv, activar]);

  // Cargar comunidades cuando cambia el código de regional (opcional)
  useEffect(() => {
    if (!activar || codReg === null) return;
    if (codReg) {
      comunidadService.listar({ cod_reg: codReg })
        .then(res => setComunidades(res.data.datos || []))
        .catch(() => setComunidades([]));
    } else {
      setComunidades([]);
    }
  }, [codReg, activar]);

  return { departamentos, provincias, regionales, comunidades };
}